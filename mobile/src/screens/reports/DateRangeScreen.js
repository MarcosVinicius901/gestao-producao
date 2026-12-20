import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Card } from '../../components/common';
import { CalendarGrid } from '../../components/forms';
import { useTheme } from '../../contexts/ThemeContext';
import { addDays, dateBR, endOfDay, startOfDay } from '../../utils/format';

export function DateRangeScreen({ navigation, route }) {
  const c = useTheme().colors;
  const returnTo = route.params?.returnTo || 'Reports';
  const [range, setRange] = useState({ from: startOfDay(addDays(Date.now(), -14)), to: startOfDay() });
  const [picking, setPicking] = useState('to'); // próximo toque define "from" ou "to"

  const onSelect = (ms) => {
    if (picking === 'from') {
      setRange({ from: ms, to: Math.max(ms, range.to) });
      setPicking('to');
    } else {
      setRange(ms < range.from ? { from: ms, to: range.from } : { ...range, to: ms });
      setPicking('from');
    }
  };

  const apply = () => navigation.navigate(returnTo, { range: { from: startOfDay(range.from), to: endOfDay(range.to) } });

  return (
    <Screen title="Escolher datas" footer={<Button title="Aplicar" onPress={apply} />}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card onPress={() => setPicking('from')} style={{ flex: 1, borderWidth: 2, borderColor: picking === 'from' ? c.primary : 'transparent' }}>
          <AppText variant="small" color={c.textMuted}>De</AppText>
          <AppText variant="label">{dateBR(range.from)}</AppText>
        </Card>
        <Card onPress={() => setPicking('to')} style={{ flex: 1, borderWidth: 2, borderColor: picking === 'to' ? c.primary : 'transparent' }}>
          <AppText variant="small" color={c.textMuted}>Até</AppText>
          <AppText variant="label">{dateBR(range.to)}</AppText>
        </Card>
      </View>
      <AppText variant="small" color={c.textMuted}>{picking === 'from' ? 'Toque no dia em que começa.' : 'Toque no dia em que termina.'}</AppText>
      <CalendarGrid from={range.from} to={range.to} onSelect={onSelect} maxDate={Date.now()} />
    </Screen>
  );
}
