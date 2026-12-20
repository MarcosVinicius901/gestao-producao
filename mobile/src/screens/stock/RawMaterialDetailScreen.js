import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Badge, Button, Card, ConfirmDialog, Loading, Money } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import { useQuery } from '../../hooks/useQuery';
import { stockService } from '../../services/stockService';
import { REASON_LABELS } from '../../constants/strings';
import { dateBR, qtyUnit } from '../../utils/format';
import { isLow, unitShort } from '../products/ProductsScreen';

export function RawMaterialDetailScreen({ navigation, route }) {
  const c = useTheme().colors;
  const toast = useToast();
  const { id } = route.params;
  const [confirm, setConfirm] = useState(false);
  const { data, loading } = useQuery(async () => ({
    raw: await stockService.getRaw(id),
    moves: await stockService.history({ itemId: id, limit: 6 }),
  }), [id]);

  if (loading || !data) return <Screen title="Matéria-prima"><Loading /></Screen>;
  const { raw, moves } = data;
  if (!raw) return <Screen title="Matéria-prima"><AppText align="center">Item não encontrado.</AppText></Screen>;
  const unit = unitShort(raw.unit);
  const low = isLow(raw);

  const remove = async () => {
    await stockService.removeRaw(id);
    setConfirm(false);
    navigation.goBack();
    toast.show('Matéria-prima excluída');
  };

  return (
    <Screen
      title={raw.name}
      footer={
        <>
          <Button title="Entrada ou saída" icon="swap-horizontal" onPress={() => navigation.navigate('StockMove', { itemId: id, itemType: 'raw', direction: 'in', })} />
          <Button title="Excluir matéria-prima" variant="danger" onPress={() => setConfirm(true)} />
        </>
      }
    >
      <Card style={{ gap: 4 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AppText variant="small" color={c.textMuted}>Você tem</AppText>
          {low ? <Badge label="Acabando" tone="amber" /> : null}
        </View>
        <AppText variant="hero" color={low ? c.amberText : c.green}>{qtyUnit(raw.stock, unit)}</AppText>
        {raw.min_stock > 0 ? <AppText variant="small" color={c.textMuted}>{`Avisar com menos de ${qtyUnit(raw.min_stock, unit)}`}</AppText> : null}
      </Card>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card style={{ flex: 1 }}><AppText variant="caption" color={c.textMuted}>Preço pago</AppText><Money value={raw.price} /></Card>
        <Card style={{ flex: 1 }}><AppText variant="caption" color={c.textMuted}>Onde comprou</AppText><AppText weight="bold">{raw.supplier_name || '—'}</AppText></Card>
      </View>
      <AppText variant="heading">Últimas compras e usos</AppText>
      {moves.length === 0 ? <AppText color={c.textMuted}>Ainda não há movimentos.</AppText> : moves.map((m) => (
        <Card key={m.id} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <AppText weight="bold" color={m.qty > 0 ? c.green : c.red} style={{ minWidth: 64 }}>{`${m.qty > 0 ? '+' : '−'}${qtyUnit(Math.abs(m.qty), unit)}`}</AppText>
          <View style={{ flex: 1 }}>
            <AppText weight="bold">{REASON_LABELS[m.reason] || m.reason}</AppText>
            <AppText variant="small" color={c.textMuted}>{dateBR(m.moved_at)}</AppText>
          </View>
        </Card>
      ))}
      <ConfirmDialog
        visible={confirm} title="Excluir esta matéria-prima?" message="O histórico das produções continua guardado."
        confirmLabel="Sim, excluir" cancelLabel="Não, manter" onConfirm={remove} onCancel={() => setConfirm(false)}
      />
    </Screen>
  );
}
