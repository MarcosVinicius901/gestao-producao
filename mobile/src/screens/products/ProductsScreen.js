import React, { useState } from 'react';
import { View, TextInput } from 'react-native';
import { Screen, RoundAction } from '../../components/layout/Screen';
import { AppText, Badge, Card, Chip, EmptyState, Icon, Loading, Money, Thumb } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuery } from '../../hooks/useQuery';
import { productService } from '../../services/productService';
import { UNITS } from '../../constants/strings';
import { fontFamily } from '../../constants/typography';
import { qtyUnit } from '../../utils/format';
import { isLowStock } from '../../models';

export const unitShort = (u) => UNITS.find((x) => x.value === u)?.short || u;
export const isLow = isLowStock;

export function ProductsScreen({ navigation }) {
  const c = useTheme().colors;
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const { data, loading } = useQuery(async () => ({
    products: await productService.list({ search, type }),
    types: await productService.types(),
    total: (await productService.list()).length,
  }), [search, type]);

  return (
    <Screen
      tabTitle="Produtos"
      right={<RoundAction icon="add" label="Cadastrar produto" onPress={() => navigation.navigate('ProductForm')} />}
      contentStyle={{ gap: 12 }}
    >
      {data?.total === 0 && !search ? (
        <EmptyState icon="cube-outline" title="Você ainda não cadastrou nenhum produto" text="Cadastre o que você produz para poder vender e controlar o estoque." actionLabel="Cadastrar produto" onAction={() => navigation.navigate('ProductForm')} />
      ) : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.surface, borderRadius: 24, paddingHorizontal: 14, minHeight: 46, borderWidth: 1, borderColor: c.border }}>
            <Icon name="search" size={20} />
            <TextInput
              accessibilityLabel="Buscar produto"
              value={search}
              onChangeText={setSearch}
              placeholder="Buscar produto"
              placeholderTextColor="#8A8A8A"
              style={{ flex: 1, fontFamily: fontFamily.regular, fontSize: 16, color: c.text }}
            />
          </View>
          {data?.types?.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Chip label="Todos" selected={!type} onPress={() => setType('')} />
              {data.types.map((t) => <Chip key={t} label={t} selected={type === t} onPress={() => setType(t)} />)}
            </View>
          ) : null}
          {loading || !data ? <Loading /> : data.products.length === 0 ? (
            <AppText align="center" color={c.textMuted}>Nenhum produto encontrado.</AppText>
          ) : (
            data.products.map((p) => (
              <Card key={p.id} onPress={() => navigation.navigate('ProductDetail', { id: p.id })} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <Thumb photo={p.photo} type={p.type} />
                <View style={{ flex: 1, gap: 2 }}>
                  <AppText weight="bold">{p.name}</AppText>
                  <Money value={p.price} tone="green" variant="small" />
                  <AppText variant="small" color={c.textMuted}>{`Estoque: ${qtyUnit(p.stock, unitShort(p.unit))}`}</AppText>
                </View>
                {isLow(p) ? <Badge label="Estoque baixo" tone="amber" /> : null}
              </Card>
            ))
          )}
        </>
      )}
    </Screen>
  );
}
