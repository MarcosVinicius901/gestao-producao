import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Card, Chip, EmptyState, Loading } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuery } from '../../hooks/useQuery';
import { stockService } from '../../services/stockService';
import { REASON_LABELS } from '../../constants/strings';
import { dayLabel, qtyUnit } from '../../utils/format';
import { unitShort } from '../products/ProductsScreen';

export function StockHistoryScreen({ route }) {
  const c = useTheme().colors;
  const [direction, setDirection] = useState('all');
  const itemId = route.params?.itemId || null;
  const { data, loading } = useQuery(() => stockService.history({ direction, itemId }), [direction, itemId]);

  return (
    <Screen title="Histórico do estoque">
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[['all', 'Tudo'], ['in', 'Entradas'], ['out', 'Saídas']].map(([value, label]) => (
          <Chip key={value} label={label} selected={direction === value} onPress={() => setDirection(value)} />
        ))}
      </View>
      {loading || !data ? <Loading /> : data.length === 0 ? (
        <EmptyState icon="time-outline" title="Nenhum movimento ainda" text="Tudo que entrar e sair do estoque aparece aqui." />
      ) : data.map((m) => (
        <Card key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ minWidth: 72 }}>
            <AppText weight="bold" color={m.qty > 0 ? c.green : c.red}>{`${m.qty > 0 ? '+' : '−'}${qtyUnit(Math.abs(m.qty), unitShort(m.unit))}`}</AppText>
          </View>
          <View style={{ flex: 1 }}>
            <AppText weight="bold">{m.item_name}</AppText>
            <AppText variant="small" color={c.textMuted}>{`${m.qty > 0 ? 'Entrada' : 'Saída'} · ${REASON_LABELS[m.reason] || m.reason} · ${dayLabel(m.moved_at)}`}</AppText>
          </View>
        </Card>
      ))}
    </Screen>
  );
}
