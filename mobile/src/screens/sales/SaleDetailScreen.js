import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Avatar, Badge, Button, Card, ConfirmDialog, Loading, Money } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import { useQuery } from '../../hooks/useQuery';
import { saleService } from '../../services/saleService';
import { receiptService } from '../../services/receiptService';
import { dateBR, qty, receiptNumber, timeBR } from '../../utils/format';

export function SaleDetailScreen({ navigation, route }) {
  const c = useTheme().colors;
  const toast = useToast();
  const { id } = route.params;
  const { data: sale, loading } = useQuery(() => saleService.get(id), [id]);
  const [confirm, setConfirm] = useState(false);

  if (loading) return <Screen title="Venda"><Loading /></Screen>;
  if (!sale) return <Screen title="Venda"><AppText align="center">Venda não encontrada.</AppText></Screen>;

  const canceled = sale.status === 'cancelada';
  const pending = sale.pay_status === 'pendente';

  const cancel = async () => {
    await saleService.cancel(id);
    setConfirm(false);
    toast.show('Venda cancelada. Produtos de volta ao estoque.');
  };

  return (
    <Screen
      title="Venda"
      footer={
        <>
          <Button title="Ver comprovante" icon="receipt-outline" onPress={() => navigation.navigate('Receipt', { id })} />
          <Button title="Compartilhar" icon="share-social-outline" variant="secondary" onPress={() => navigation.navigate('Receipt', { id, share: true })} />
          {!canceled ? <Button title="Cancelar venda" variant="danger" onPress={() => setConfirm(true)} /> : null}
        </>
      }
    >
      <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Avatar name={sale.customer_name} size={46} />
        <View style={{ flex: 1 }}>
          <AppText weight="bold">{sale.customer_name}</AppText>
          <AppText variant="small" color={c.textMuted}>{`${dateBR(sale.sold_at)} · ${timeBR(sale.sold_at)}`}</AppText>
          <AppText variant="small" color={c.textMuted}>{`Venda nº ${receiptNumber(sale.number)}`}</AppText>
        </View>
        <Badge label={canceled ? 'Cancelada' : pending ? 'A receber' : 'Pago'} tone={canceled ? 'gray' : pending ? 'amber' : 'green'} />
      </Card>
      <Card style={{ gap: 8 }}>
        <AppText variant="label">O que foi vendido</AppText>
        {sale.items.map((i) => (
          <View key={i.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            <AppText style={{ flex: 1 }}>{`${qty(i.qty)} × ${i.name}`}</AppText>
            <Money value={i.qty * i.unit_price} />
          </View>
        ))}
        <View style={{ height: 1, backgroundColor: '#E5E5E5' }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AppText variant="label">Total</AppText>
          <Money value={sale.total} tone="green" variant="money" />
        </View>
        <AppText variant="small" color={c.textMuted}>{`Pagamento: ${receiptService.methodLabel(sale.payment_method)}`}</AppText>
      </Card>
      <ConfirmDialog
        visible={confirm} title="Cancelar esta venda?" message="Os produtos voltam para o estoque."
        confirmLabel="Sim, cancelar" cancelLabel="Não, voltar" onConfirm={cancel} onCancel={() => setConfirm(false)}
      />
    </Screen>
  );
}
