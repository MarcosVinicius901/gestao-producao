import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Avatar, Badge, Button, Card, ConfirmDialog, Loading, Money } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import { useQuery } from '../../hooks/useQuery';
import { moneyService } from '../../services/moneyService';
import { customerService } from '../../services/customerService';
import { openWhatsApp } from '../../utils/linking';
import { dateBR, dateLong, money, receiptNumber } from '../../utils/format';
import { saleService } from '../../services/saleService';

export function ReceivableDetailScreen({ navigation, route }) {
  const c = useTheme().colors;
  const toast = useToast();
  const { id } = route.params;
  const { data, loading } = useQuery(async () => {
    const tx = await moneyService.get(id);
    if (!tx) return null;
    const sale = tx.sale_id ? await saleService.get(tx.sale_id) : null;
    const customer = tx.customer_id ? (await customerService.summary(tx.customer_id))?.customer : null;
    return { tx, sale, customer };
  }, [id]);
  const [confirm, setConfirm] = useState(false);

  if (loading) return <Screen title="Conta"><Loading /></Screen>;
  if (!data) return <Screen title="Conta"><AppText align="center">Conta não encontrada.</AppText></Screen>;
  const { tx, sale, customer } = data;
  const receive = tx.type === 'entrada';
  const open = tx.status === 'pendente';
  const name = tx.counterpart || tx.description || tx.category;

  const settle = async () => {
    await moneyService.markPaid(id);
    setConfirm(false);
    toast.show(receive ? 'Recebimento anotado!' : 'Pagamento anotado!');
  };

  return (
    <Screen
      title={receive ? 'Conta a receber' : 'Conta a pagar'}
      footer={
        <>
          {open ? <Button title={receive ? 'Marcar como recebido' : 'Marcar como pago'} variant="success" onPress={() => setConfirm(true)} /> : null}
          {open && receive && customer?.phone ? (
            <Button title="Lembrar pelo WhatsApp" icon="logo-whatsapp" variant="secondary" onPress={() => openWhatsApp(customer.phone, `Olá, ${customer.name}! Passando para lembrar do pagamento de ${money(tx.amount)}, combinado para ${dateBR(tx.due_date || tx.date)}. Obrigada!`)} />
          ) : null}
          {sale ? <Button title="Ver a venda" variant="secondary" onPress={() => navigation.navigate('SaleDetail', { id: sale.id })} /> : null}
        </>
      }
    >
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar name={name} size={46} />
        <AppText weight="bold" style={{ flex: 1 }}>{name}</AppText>
        <Badge label={open ? (receive ? 'A receber' : 'A pagar') : 'Pago'} tone={open ? 'amber' : 'green'} />
      </Card>
      <Card style={{ gap: 10 }}>
        <View><AppText variant="small" color={c.textMuted}>Valor</AppText><Money value={tx.amount} variant="hero" /></View>
        {tx.due_date ? <View><AppText variant="small" color={c.textMuted}>Vence em</AppText><AppText variant="heading">{dateBR(tx.due_date)}</AppText></View> : null}
        {sale ? <View><AppText variant="small" color={c.textMuted}>Venda</AppText><AppText weight="bold">{`nº ${receiptNumber(sale.number)} · ${dateLong(sale.sold_at).toLowerCase()}`}</AppText></View> : null}
        {!open && tx.paid_at ? <View><AppText variant="small" color={c.textMuted}>Pago em</AppText><AppText weight="bold">{dateBR(tx.paid_at)}</AppText></View> : null}
      </Card>
      <ConfirmDialog
        visible={confirm} danger={false} icon="cash-outline"
        title={receive ? `Recebeu ${money(tx.amount)}?` : 'Já pagou esta conta?'}
        message={receive ? `De ${name}. O valor entra no seu dinheiro de hoje.` : 'O valor sai do seu dinheiro de hoje.'}
        confirmLabel={receive ? 'Sim, recebi' : 'Sim, paguei'} cancelLabel="Ainda não" onConfirm={settle} onCancel={() => setConfirm(false)}
      />
    </Screen>
  );
}
