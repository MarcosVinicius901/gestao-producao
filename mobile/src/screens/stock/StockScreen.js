import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen, RoundAction } from '../../components/layout/Screen';
import { AppText, Button, Card, EmptyState, Loading, ProgressBar, Segmented, Icon } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useSettings } from '../../contexts/SettingsContext';
import { useQuery } from '../../hooks/useQuery';
import { stockService } from '../../services/stockService';
import { qtyUnit } from '../../utils/format';
import { unitShort } from '../products/ProductsScreen';

export const stockColor = (item, c) => {
  if (item.stock <= 0 || (item.min_stock > 0 && item.stock <= item.min_stock / 2)) return c.red;
  if (item.min_stock > 0 && item.stock <= item.min_stock) return '#C98A00';
  return c.green;
};

export function StockScreen({ navigation, route }) {
  const c = useTheme().colors;
  const { settings } = useSettings();
  const [tab, setTab] = useState(route.params?.tab || 'products');
  const { data, loading } = useQuery(() => stockService.overview());

  const items = tab === 'products' ? data?.products : data?.raws;
  const count = tab === 'products' ? data?.productCount : data?.rawCount;
  const low = tab === 'products' ? data?.productLow : data?.rawLow;

  return (
    <Screen
      title="Meu estoque"
      right={<RoundAction icon="time-outline" label="Histórico do estoque" onPress={() => navigation.navigate('StockHistory')} />}
      footer={<Button title="Entrada ou saída" icon="swap-horizontal" onPress={() => navigation.navigate('StockMove', {})} />}
    >
      <Segmented options={[{ value: 'products', label: 'Produtos' }, { value: 'raws', label: 'Matéria-prima' }]} value={tab} onChange={setTab} />
      {loading || !data ? <Loading /> : (
        <>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Card style={{ flex: 1, alignItems: 'center' }}>
              <AppText variant="caption" color={c.textMuted}>Itens no estoque</AppText>
              <AppText variant="money" color={c.primary}>{String(count)}</AppText>
            </Card>
            <Card style={{ flex: 1, alignItems: 'center' }}>
              <AppText variant="caption" color={c.textMuted}>Acabando</AppText>
              <AppText variant="money" color={low > 0 && settings.alertLowStock ? c.red : c.primary}>{String(low)}</AppText>
            </Card>
          </View>
          {tab === 'raws' ? <Button title="Nova matéria-prima" icon="add" variant="soft" onPress={() => navigation.navigate('RawMaterialForm')} /> : null}
          {items.length === 0 ? (
            <EmptyState icon="cube-outline" title="Nada por aqui ainda" text={tab === 'products' ? 'Cadastre seus produtos para controlar o estoque.' : 'Cadastre a matéria-prima que você usa para produzir.'} />
          ) : items.map((item) => {
            const color = stockColor(item, c);
            const ratio = item.min_stock > 0 ? item.stock / (item.min_stock * 3) : item.stock > 0 ? 1 : 0;
            const unit = unitShort(item.unit);
            return (
              <Card
                key={item.id}
                onPress={() => navigation.navigate(tab === 'products' ? 'ProductDetail' : 'RawMaterialDetail', { id: item.id })}
                style={{ gap: 6 }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ flex: 1 }}>
                    <AppText weight="bold">{item.name}</AppText>
                    {item.min_stock > 0 ? <AppText variant="caption" color={c.textMuted}>{`Mínimo: ${qtyUnit(item.min_stock, unit)}`}</AppText> : null}
                  </View>
                  <AppText variant="heading" color={color === c.green ? c.text : color}>{qtyUnit(item.stock, unit)}</AppText>
                  <Icon name="chevron-forward" size={18} color={c.textMuted} />
                </View>
                <ProgressBar value={ratio} color={color} />
              </Card>
            );
          })}
        </>
      )}
    </Screen>
  );
}
