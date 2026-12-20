import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen, RoundAction } from '../../components/layout/Screen';
import { AppText, Badge, Card, Chip, EmptyState, Loading, Money } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuery } from '../../hooks/useQuery';
import { saleService, SALE_FILTERS } from '../../services/saleService';
import { receiptService } from '../../services/receiptService';
import { dateTimeLabel, pluralize } from '../../utils/format';

export function SalesScreen({ navigation, route }) {
  const c = useTheme().colors;
  const [filter, setFilter] = useState(route.params?.filter || 'hoje');
  const { data, loading } = useQuery(() => saleService.list(filter), [filter]);

  React.useEffect(() => {
    if (route.params?.filter) setFilter(route.params.filter);
  }, [route.params?.filter]);

  const label = SALE_FILTERS.find((f) => f.key === filter)?.label;

  return (
    <Screen tabTitle="Vendas" right={<RoundAction icon="add" label="Nova venda" onPress={() => navigation.navigate('NewSale')} />}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {SALE_FILTERS.map((f) => <Chip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />)}
      </View>
      {loading || !data ? <Loading /> : (
        <>
          <Card tone="dark" style={{ gap: 2 }}>
            <AppText variant="small" color="#D7CCF5">{`${label} · ${pluralize(data.count, 'venda', 'vendas')}`}</AppText>
            <Money value={data.total} variant="money" tone="white" />
          </Card>
          {data.sales.length === 0 ? (
            <EmptyState icon="bag-handle-outline" title="Nenhuma venda aqui" text="Toque no + para registrar uma venda." actionLabel="Nova venda" onAction={() => navigation.navigate('NewSale')} />
          ) : data.sales.map((s) => {
            const canceled = s.status === 'cancelada';
            const pending = s.pay_status === 'pendente';
            return (
              <Card key={s.id} onPress={() => navigation.navigate('SaleDetail', { id: s.id })} style={{ gap: 4 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <AppText weight="bold" style={{ flex: 1 }} numberOfLines={1}>{s.customer_name}</AppText>
                  <Money value={s.total} />
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <AppText variant="small" color={c.textMuted}>{`${dateTimeLabel(s.sold_at)} · ${receiptService.methodLabel(s.payment_method)}`}</AppText>
                  <Badge label={canceled ? 'Cancelada' : pending ? 'A receber' : 'Pago'} tone={canceled ? 'gray' : pending ? 'amber' : 'green'} />
                </View>
              </Card>
            );
          })}
        </>
      )}
    </Screen>
  );
}
