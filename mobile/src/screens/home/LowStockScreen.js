import React from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Badge, Button, Card, EmptyState, Loading, Icon } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuery } from '../../hooks/useQuery';
import { productService } from '../../services/productService';
import { UNITS } from '../../constants/strings';
import { qtyUnit } from '../../utils/format';

export function LowStockScreen({ navigation }) {
  const c = useTheme().colors;
  const { data, loading } = useQuery(() => productService.lowStockAll());
  const short = (u) => UNITS.find((x) => x.value === u)?.short || u;

  return (
    <Screen
      title="Produtos em falta"
      footer={
        <>
          <Button title="Registrar produção" icon="leaf-outline" onPress={() => navigation.navigate('ProductionNew')} />
          <Button title="Registrar entrada de estoque" variant="secondary" onPress={() => navigation.navigate('StockMove', { direction: 'in' })} />
        </>
      }
    >
      {loading || !data ? <Loading /> : data.length === 0 ? (
        <EmptyState icon="checkmark-circle-outline" title="Tudo certo por aqui!" text="Nenhum item está acabando agora." />
      ) : (
        <>
          <AppText color={c.textMuted}>Estes itens estão acabando. Veja o que precisa fazer ou comprar.</AppText>
          {data.map((item) => (
            <Card
              key={`${item.kind}-${item.id}`}
              onPress={() => (item.kind === 'product' ? navigation.navigate('ProductDetail', { id: item.id }) : navigation.navigate('RawMaterialDetail', { id: item.id }))}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              <View style={{ minWidth: 58, height: 52, borderRadius: 12, backgroundColor: c.redLight, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
                <AppText weight="bold" color={c.red}>{qtyUnit(item.stock, short(item.unit))}</AppText>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText weight="bold">{item.name}</AppText>
                <AppText variant="small" color={c.textMuted}>{`${item.kindLabel} · restam ${qtyUnit(item.stock, short(item.unit))}`}</AppText>
              </View>
              <Badge label={item.stock <= 0 ? 'Acabou' : item.stock <= item.min_stock / 2 ? 'Quase sem' : 'Acabando'} tone={item.stock <= 0 ? 'red' : 'amber'} />
              <Icon name="chevron-forward" size={18} color={c.textMuted} />
            </Card>
          ))}
        </>
      )}
    </Screen>
  );
}
