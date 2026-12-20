import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, BottomSheet, Button, Card, EmptyState, Loading, Money } from '../../components/common';
import { Pressable } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuery } from '../../hooks/useQuery';
import { productionService } from '../../services/productionService';
import { dayLabel, dateBR, monthName, pluralize, qtyUnit } from '../../utils/format';
import { unitShort } from '../products/ProductsScreen';

export function ProductionScreen({ navigation }) {
  const c = useTheme().colors;
  const { data, loading } = useQuery(() => productionService.summary());
  const [detail, setDetail] = useState(null);

  const open = async (id) => setDetail(await productionService.get(id));

  return (
    <Screen title="Minha produção" footer={<Button title="Registrar produção" icon="leaf-outline" onPress={() => navigation.navigate('ProductionNew')} />}>
      {loading || !data ? <Loading /> : (
        <>
          <Card tone="dark" style={{ gap: 2 }}>
            <AppText variant="small" color="#D7CCF5">{`Registrado em ${monthName()}`}</AppText>
            <AppText variant="title" color={c.white}>{pluralize(data.count, 'produção', 'produções')}</AppText>
          </Card>
          <AppText variant="heading">Últimas produções</AppText>
          {data.recent.length === 0 ? (
            <EmptyState icon="leaf-outline" title="Nenhuma produção ainda" text="Registre o que você produziu e o estoque se ajusta sozinho." />
          ) : data.recent.map((p) => (
            <Card key={p.id} onPress={() => open(p.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <AppText weight="bold" color={c.primary} style={{ minWidth: 64 }}>{qtyUnit(p.qty, unitShort(p.unit))}</AppText>
              <View style={{ flex: 1 }}>
                <AppText weight="bold">{p.product_name}</AppText>
                <AppText variant="small" color={c.textMuted}>{dayLabel(p.produced_at)}</AppText>
              </View>
            </Card>
          ))}
          <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Reports')} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
            <AppText weight="bold" color={c.primary}>Veja também: Relatório de produção</AppText>
          </Pressable>
        </>
      )}
      <BottomSheet visible={Boolean(detail)} title={detail?.product_name} onClose={() => setDetail(null)}>
        {detail ? (
          <>
            <AppText align="center" color={c.textMuted}>{`${qtyUnit(detail.qty, unitShort(detail.unit))} · ${dateBR(detail.produced_at)}`}</AppText>
            <AppText weight="bold">O que foi usado</AppText>
            {detail.items.length === 0 ? <AppText color={c.textMuted}>Nada foi anotado.</AppText> : detail.items.map((i) => (
              <View key={i.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <AppText>{i.name}</AppText>
                <AppText weight="bold">{`−${qtyUnit(i.qty, unitShort(i.unit))}`}</AppText>
              </View>
            ))}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
              <AppText weight="bold">Custo estimado</AppText>
              <Money value={detail.total_cost} />
            </View>
          </>
        ) : null}
      </BottomSheet>
    </Screen>
  );
}
