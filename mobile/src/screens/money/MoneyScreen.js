import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Screen, RoundAction } from '../../components/layout/Screen';
import { AppText, Button, Card, Chip, EmptyState, Icon, Loading, Money, PeriodSheet } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuery } from '../../hooks/useQuery';
import { moneyService } from '../../services/moneyService';
import { resolvePeriod } from '../../utils/periods';
import { dayLabel } from '../../utils/format';

export function MoneyScreen({ navigation, route }) {
  const c = useTheme().colors;
  const [periodKey, setPeriodKey] = useState('mes');
  const [custom, setCustom] = useState(null);
  const [sheet, setSheet] = useState(false);
  const [filter, setFilter] = useState('all');
  const period = resolvePeriod(periodKey, custom || {});
  const { data, loading } = useQuery(() => moneyService.summary(period.from, period.to), [period.from, period.to]);

  React.useEffect(() => {
    if (route.params?.range) {
      setCustom(route.params.range);
      setPeriodKey('datas');
    }
  }, [route.params?.range]);

  const items = (data?.items || []).filter((i) => filter === 'all' || (filter === 'in' ? i.type === 'entrada' : i.type === 'gasto'));

  return (
    <Screen
      title="Meu dinheiro"
      right={<RoundAction icon="swap-vertical" label="A receber e a pagar" onPress={() => navigation.navigate('Receivables')} />}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button title="Entrada" icon="add" variant="success" style={{ flex: 1 }} onPress={() => navigation.navigate('TransactionForm', { kind: 'entrada' })} />
          <Button title="Gasto" icon="remove" variant="destructive" style={{ flex: 1 }} onPress={() => navigation.navigate('TransactionForm', { kind: 'gasto' })} />
        </View>
      }
    >
      <Pressable
        accessibilityRole="button" onPress={() => setSheet(true)}
        style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.surface, borderRadius: 20, paddingHorizontal: 14, minHeight: 40, borderWidth: 1, borderColor: c.border }}
      >
        <AppText weight="bold" variant="small">{period.label}</AppText>
        <Icon name="chevron-down" size={16} />
      </Pressable>
      {loading || !data ? <Loading /> : (
        <>
          <Card tone="dark" style={{ gap: 2 }}>
            <AppText variant="small" color="#D7CCF5">Saldo do período</AppText>
            <Money value={data.balance} variant="hero" tone="white" />
          </Card>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Card style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}><Icon name="arrow-down-circle" size={20} color={c.green} /><AppText variant="small" color={c.textMuted}>Entradas</AppText></View>
              <Money value={data.income} tone="green" variant="heading" />
            </Card>
            <Card style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}><Icon name="arrow-up-circle" size={20} color={c.red} /><AppText variant="small" color={c.textMuted}>Saídas</AppText></View>
              <Money value={data.expense} tone="red" variant="heading" />
            </Card>
          </View>
          <Card tone="soft" onPress={() => navigation.navigate('FinancialTip')} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Icon name="bulb-outline" size={22} color={c.primary} />
            <AppText variant="small" style={{ flex: 1 }}>Dica: anote até os gastos pequenos.</AppText>
            <AppText weight="bold" color={c.primary}>Ver</AppText>
          </Card>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[['all', 'Tudo'], ['in', 'Entradas'], ['out', 'Saídas']].map(([v, l]) => <Chip key={v} label={l} selected={filter === v} onPress={() => setFilter(v)} />)}
          </View>
          {items.length === 0 ? <EmptyState icon="wallet-outline" title="Nada anotado neste período" text="Use os botões Entrada e Gasto para anotar." /> : items.map((t) => {
            const income = t.type === 'entrada';
            const pending = t.status === 'pendente';
            return (
              <Card
                key={t.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
                onPress={pending ? () => navigation.navigate('ReceivableDetail', { id: t.id }) : undefined}
              >
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: income ? c.greenLight : c.redLight, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={income ? 'arrow-down' : 'arrow-up'} size={20} color={income ? c.green : c.red} />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText weight="bold" numberOfLines={1}>{t.counterpart || t.description || t.category}</AppText>
                  <AppText variant="small" color={c.textMuted}>{`${t.category || ''} · ${pending ? (income ? 'a receber' : 'a pagar') : dayLabel(t.paid_at || t.date).toLowerCase()}`}</AppText>
                </View>
                <Money value={t.amount} tone={income ? 'green' : 'red'} prefix={income ? '+ ' : '− '} />
              </Card>
            );
          })}
        </>
      )}
      <PeriodSheet
        visible={sheet} value={periodKey} onClose={() => setSheet(false)}
        onApply={(key) => { setPeriodKey(key); setSheet(false); }}
        onPickDates={() => { setSheet(false); navigation.navigate('DateRange', { returnTo: 'Money' }); }}
      />
    </Screen>
  );
}
