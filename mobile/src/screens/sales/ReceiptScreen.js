import React, { useEffect, useRef, useState } from 'react';
import { Alert, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Screen } from '../../components/layout/Screen';
import { AppText, BottomSheet, Button, Loading, ListRow } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuery } from '../../hooks/useQuery';
import { saleService } from '../../services/saleService';
import { receiptService } from '../../services/receiptService';
import { exportService } from '../../services/exportService';
import { openWhatsApp } from '../../utils/linking';
import { friendlyMessage } from '../../utils/errors';

export function ReceiptScreen({ route }) {
  const c = useTheme().colors;
  const { user } = useAuth();
  const { id } = route.params;
  const paper = useRef(null);
  const [sheet, setSheet] = useState(false);
  const { data: sale, loading } = useQuery(() => saleService.get(id), [id]);

  useEffect(() => {
    if (route.params?.share) setSheet(true);
  }, [route.params?.share]);

  if (loading || !sale) return <Screen title="Comprovante"><Loading /></Screen>;
  const data = receiptService.build(sale, user);

  const safe = (action) => async () => {
    setSheet(false);
    try {
      await action();
    } catch (e) {
      Alert.alert('Não deu certo', friendlyMessage(e));
    }
  };

  const whatsapp = safe(async () => {
    await openWhatsApp(null, receiptService.toText(data));
  });
  const image = safe(async () => {
    const uri = await captureRef(paper, { format: 'png', quality: 1 });
    await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Comprovante' });
  });
  const pdf = safe(() => exportService.exportPdf(receiptService.toHtml(data), 'Comprovante'));
  const print = safe(() => exportService.print(receiptService.toHtml(data)));

  return (
    <Screen
      title="Comprovante"
      footer={
        <>
          <Button title="Imprimir" icon="print-outline" onPress={print} />
          <Button title="Compartilhar" icon="share-social-outline" variant="secondary" onPress={() => setSheet(true)} />
        </>
      }
    >
      <View ref={paper} collapsable={false} style={{ backgroundColor: c.surface, borderRadius: 12, padding: 18, gap: 8, borderWidth: 1, borderColor: c.border }}>
        <AppText variant="heading" align="center">{data.business}</AppText>
        {data.place ? <AppText variant="small" align="center" color={c.textMuted}>{data.place}</AppText> : null}
        <AppText weight="bold" align="center" style={{ marginTop: 8 }}>COMPROVANTE DE VENDA</AppText>
        {data.canceled ? <AppText weight="bold" align="center" color={c.red}>VENDA CANCELADA</AppText> : null}
        {[['Número', data.number], ['Data', data.date], ['Cliente', data.customer]].map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText color={c.textMuted}>{k}</AppText>
            <AppText weight="bold" style={{ flexShrink: 1, textAlign: 'right' }}>{v}</AppText>
          </View>
        ))}
        <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: c.border, marginVertical: 4 }} />
        {data.items.map((i, index) => (
          <View key={index} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            <AppText style={{ flex: 1 }}>{i.line}</AppText>
            <AppText weight="bold">{i.amount}</AppText>
          </View>
        ))}
        <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: c.border, marginVertical: 4 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText variant="heading">TOTAL</AppText>
          <AppText variant="heading">{data.total}</AppText>
        </View>
        <AppText color={c.textMuted}>{`Pagamento: ${data.payment}`}</AppText>
        <AppText align="center" weight="semibold" style={{ marginTop: 10 }}>Obrigada pela preferência!</AppText>
      </View>
      <BottomSheet visible={sheet} title="Compartilhar comprovante" onClose={() => setSheet(false)}>
        <View style={{ borderRadius: 12, overflow: 'hidden' }}>
          <ListRow icon="logo-whatsapp" label="Enviar pelo WhatsApp" hint="Para o cliente ver no celular" onPress={whatsapp} />
          <ListRow icon="image-outline" label="Salvar como imagem" hint="Fica na galeria do celular" onPress={image} />
          <ListRow icon="document-outline" label="Salvar em PDF" hint="Para guardar ou imprimir depois" onPress={pdf} />
          <ListRow icon="print-outline" label="Imprimir" hint="Em uma impressora" onPress={print} last />
        </View>
      </BottomSheet>
    </Screen>
  );
}
