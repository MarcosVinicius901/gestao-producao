import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen, RoundAction } from '../../components/layout/Screen';
import { AppText, Avatar, Badge, Button, Card, ConfirmDialog, Loading, Money } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import { useQuery } from '../../hooks/useQuery';
import { customerService } from '../../services/customerService';
import { openWhatsApp } from '../../utils/linking';
import { dateTimeLabel } from '../../utils/format';

export function CustomerDetailScreen({ navigation, route }) {
  const c = useTheme().colors;
  const toast = useToast();
  const { id } = route.params;
  const { data, loading } = useQuery(() => customerService.summary(id), [id]);
  const [confirm, setConfirm] = useState(false);

  if (loading) return <Screen title="Cliente"><Loading /></Screen>;
  if (!data) return <Screen title="Cliente"><AppText align="center">Cliente não encontrado.</AppText></Screen>;
  const { customer, bought, owed, sales } = data;

  const remove = async () => {
    await customerService.remove(id);
    setConfirm(false);
    navigation.goBack();
    toast.show('Cliente excluído');
  };

  return (
    <Screen
      title="Cliente"
      right={<RoundAction icon="pencil" label="Editar cliente" onPress={() => navigation.navigate('CustomerForm', { id })} />}
      footer={
        <>
          <Button title="Nova venda para este cliente" icon="add" onPress={() => navigation.navigate('NewSale', { customerId: id })} />
          {customer.phone ? <Button title="Chamar no WhatsApp" icon="logo-whatsapp" variant="secondary" onPress={() => openWhatsApp(customer.phone, `Olá, ${customer.name}!`)} /> : null}
          <Button title="Excluir cliente" variant="danger" onPress={() => setConfirm(true)} />
        </>
      }
    >
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Avatar name={customer.name} size={72} />
        <AppText variant="title">{customer.name}</AppText>
        <AppText color={c.textMuted}>{[customer.phone, customer.place].filter(Boolean).join(' · ')}</AppText>
        {customer.note ? <AppText variant="small" color={c.textMuted} align="center">{customer.note}</AppText> : null}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card style={{ flex: 1, alignItems: 'center' }}><AppText variant="caption" color={c.textMuted}>Já comprou</AppText><Money value={bought} tone="green" variant="heading" /></Card>
        <Card style={{ flex: 1, alignItems: 'center' }}><AppText variant="caption" color={c.textMuted}>Falta receber</AppText><Money value={owed} tone={owed > 0 ? 'red' : 'text'} variant="heading" /></Card>
      </View>
      <AppText variant="heading">Últimas compras</AppText>
      {sales.length === 0 ? <AppText color={c.textMuted}>Ainda não comprou.</AppText> : sales.map((s) => (
        <Card key={s.id} onPress={() => navigation.navigate('SaleDetail', { id: s.id })} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <AppText weight="bold">{dateTimeLabel(s.sold_at)}</AppText>
            <Money value={s.total} />
          </View>
          <Badge label={s.pay_status === 'pendente' ? 'A receber' : 'Pago'} tone={s.pay_status === 'pendente' ? 'amber' : 'green'} />
        </Card>
      ))}
      <ConfirmDialog
        visible={confirm} title="Excluir este cliente?" message="As vendas dele continuam no histórico."
        confirmLabel="Sim, excluir" cancelLabel="Não, manter" onConfirm={remove} onCancel={() => setConfirm(false)}
      />
    </Screen>
  );
}
