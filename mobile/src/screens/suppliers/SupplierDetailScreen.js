import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen, RoundAction } from '../../components/layout/Screen';
import { AppText, Avatar, Button, Card, ConfirmDialog, Loading, Money } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import { useQuery } from '../../hooks/useQuery';
import { supplierService } from '../../services/supplierService';
import { callPhone } from '../../utils/linking';
import { dateShort, qtyUnit } from '../../utils/format';
import { unitShort } from '../products/ProductsScreen';

export function SupplierDetailScreen({ navigation, route }) {
  const c = useTheme().colors;
  const toast = useToast();
  const { id } = route.params;
  const { data, loading } = useQuery(() => supplierService.summary(id), [id]);
  const [confirm, setConfirm] = useState(false);

  if (loading) return <Screen title="Fornecedor"><Loading /></Screen>;
  if (!data) return <Screen title="Fornecedor"><AppText align="center">Fornecedor não encontrado.</AppText></Screen>;
  const { supplier, items, purchases } = data;

  const remove = async () => {
    await supplierService.remove(id);
    setConfirm(false);
    navigation.goBack();
    toast.show('Fornecedor excluído');
  };

  return (
    <Screen
      title="Fornecedor"
      right={<RoundAction icon="pencil" label="Editar fornecedor" onPress={() => navigation.navigate('SupplierForm', { id })} />}
      footer={
        <>
          <Button title="Registrar compra" icon="cart-outline" onPress={() => navigation.navigate('StockMove', { direction: 'in' })} />
          {supplier.phone ? <Button title="Ligar para o fornecedor" icon="call-outline" variant="secondary" onPress={() => callPhone(supplier.phone)} /> : null}
          <Button title="Excluir fornecedor" variant="danger" onPress={() => setConfirm(true)} />
        </>
      }
    >
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Avatar name={supplier.name} size={72} />
        <AppText variant="title" align="center">{supplier.name}</AppText>
        <AppText color={c.textMuted}>{[supplier.phone, supplier.place].filter(Boolean).join(' · ')}</AppText>
        {supplier.sells ? <AppText variant="small" color={c.textMuted}>{`Vende: ${supplier.sells}`}</AppText> : null}
      </View>
      <AppText variant="heading">O que você compra aqui</AppText>
      {items.length === 0 ? <AppText color={c.textMuted}>Cadastre uma matéria-prima e escolha este fornecedor.</AppText> : items.map((i) => (
        <Card key={i.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AppText weight="bold" style={{ flex: 1 }}>{i.name}</AppText>
          <AppText color={c.textMuted}>{`R$ ${i.price.toFixed(2).replace('.', ',')} cada`}</AppText>
        </Card>
      ))}
      <AppText variant="heading">Últimas compras</AppText>
      {purchases.length === 0 ? <AppText color={c.textMuted}>Nenhuma compra registrada.</AppText> : purchases.map((p) => (
        <Card key={p.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AppText weight="bold">{`${dateShort(p.moved_at)} · ${qtyUnit(p.qty, unitShort(p.unit))}`}</AppText>
          {p.unit_cost ? <Money value={p.qty * p.unit_cost} /> : null}
        </Card>
      ))}
      <ConfirmDialog
        visible={confirm} title="Excluir este fornecedor?" message="As matérias-primas dele continuam cadastradas."
        confirmLabel="Sim, excluir" cancelLabel="Não, manter" onConfirm={remove} onCancel={() => setConfirm(false)}
      />
    </Screen>
  );
}
