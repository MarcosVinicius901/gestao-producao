import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen, RoundAction } from '../../components/layout/Screen';
import { AppText, Badge, BottomSheet, Button, Card, ConfirmDialog, Loading, Money, ProgressBar, Thumb } from '../../components/common';
import { QtyStepper } from '../../components/forms';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuery } from '../../hooks/useQuery';
import { productService } from '../../services/productService';
import { UNITS } from '../../constants/strings';
import { qtyUnit } from '../../utils/format';
import { isLow, unitShort } from './ProductsScreen';

export function ProductDetailScreen({ navigation, route }) {
  const c = useTheme().colors;
  const toast = useToast();
  const { id } = route.params;
  const { data: p, loading } = useQuery(() => productService.get(id), [id]);
  const [confirm, setConfirm] = useState(false);
  const [adjust, setAdjust] = useState(null);

  if (loading) return <Screen title="Detalhes do produto"><Loading /></Screen>;
  if (!p) return <Screen title="Detalhes do produto"><AppText align="center">Produto não encontrado.</AppText></Screen>;

  const low = isLow(p);
  const unit = unitShort(p.unit);
  const soldBy = UNITS.find((u) => u.value === p.unit)?.label || p.unit;
  const ratio = p.min_stock > 0 ? p.stock / (p.min_stock * 2) : p.stock > 0 ? 1 : 0;

  const remove = async () => {
    await productService.remove(id);
    setConfirm(false);
    navigation.goBack();
    toast.show('Produto excluído');
  };

  const saveAdjust = async () => {
    await productService.adjustStock(p, adjust);
    setAdjust(null);
    toast.show('Estoque atualizado!');
  };

  return (
    <Screen
      title="Detalhes do produto"
      right={<RoundAction icon="pencil" label="Editar produto" onPress={() => navigation.navigate('ProductEdit', { id })} />}
      footer={
        <>
          <Button title="Registrar produção" icon="leaf-outline" onPress={() => navigation.navigate('ProductionNew', { productId: id })} />
          <Button title="Ajustar o estoque" variant="secondary" onPress={() => setAdjust(p.stock)} />
          <Button title="Excluir produto" variant="danger" onPress={() => setConfirm(true)} />
        </>
      }
    >
      <View style={{ alignItems: 'center' }}><Thumb photo={p.photo} type={p.type} size={150} rounded={16} /></View>
      <AppText variant="title">{p.name}</AppText>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {p.type ? <Badge label={p.type} tone="purple" /> : null}
        <Badge label={`Vendido por ${soldBy.toLowerCase()}`} tone="purple" />
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[['Preço de venda', p.price, 'text'], ['Custo', p.cost, 'text'], ['Lucro', p.price - p.cost, 'green']].map(([label, value, tone]) => (
          <Card key={label} style={{ flex: 1, alignItems: 'center', paddingHorizontal: 4 }}>
            <AppText variant="caption" color={c.textMuted}>{label}</AppText>
            <Money value={value} tone={value < 0 ? 'red' : tone} />
          </Card>
        ))}
      </View>
      <Card style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <AppText variant="small" color={c.textMuted}>Em estoque</AppText>
          {low ? <Badge label="Estoque baixo" tone="amber" /> : null}
        </View>
        <AppText variant="hero" color={low ? c.amberText : c.green}>{qtyUnit(p.stock, unit)}</AppText>
        <ProgressBar value={ratio} color={low ? '#C98A00' : c.green} height={7} />
        {p.min_stock > 0 ? <AppText variant="small" color={c.textMuted}>{`Avisar quando tiver ${qtyUnit(p.min_stock, unit)} ou menos`}</AppText> : null}
      </Card>
      <ConfirmDialog
        visible={confirm} title="Excluir este produto?" message="As vendas já feitas continuam no histórico."
        confirmLabel="Sim, excluir" cancelLabel="Não, manter" onConfirm={remove} onCancel={() => setConfirm(false)}
      />
      <BottomSheet visible={adjust !== null} title="Quanto você tem agora?" onClose={() => setAdjust(null)}>
        <AppText color={c.textMuted} align="center">Conte o que tem guardado e digite o número certo.</AppText>
        <View style={{ alignItems: 'center' }}>{adjust !== null ? <QtyStepper value={adjust} onChange={setAdjust} unit={unit} /> : null}</View>
        <Button title="Salvar" onPress={saveAdjust} />
      </BottomSheet>
    </Screen>
  );
}
