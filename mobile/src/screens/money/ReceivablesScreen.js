import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Badge, Button, Card, ConfirmDialog, EmptyState, Loading, Money, Segmented } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import { useQuery } from '../../hooks/useQuery';
import { moneyService } from '../../services/moneyService';
import { dateShort, diffDays, dueLabel } from '../../utils/format';

export const dueTone = (ms) => (diffDays(ms) <= 1 ? 'red' : 'purple');

export function ReceivablesScreen({ navigation, route }) {
  const c = useTheme().colors;
  const toast = useToast();
  const [tab, setTab] = useState(route.params?.tab || 'receber');
  const [target, setTarget] = useState(null);
  const { data, loading } = useQuery(async () => ({
    receber: await moneyService.pending('entrada'),
    pagar: await moneyService.pending('gasto'),
  }));

  const list = data ? data[tab] : [];
  const total = list.reduce((s, t) => s + t.amount, 0);
  const receive = tab === 'receber';

  const settle = async () => {
    await moneyService.markPaid(target.id);
    setTarget(null);
    toast.show(receive ? 'Recebimento anotado!' : 'Pagamento anotado!');
  };

  return (
    <Screen title="A receber e a pagar">
      <Segmented
        options={[{ value: 'receber', label: `A receber (${data?.receber.length ?? 0})` }, { value: 'pagar', label: `A pagar (${data?.pagar.length ?? 0})` }]}
        value={tab} onChange={setTab}
      />
      {loading || !data ? <Loading /> : (
        <>
          <Card tone="amber" style={{ gap: 2 }}>
            <AppText variant="small" color={c.amberText}>{receive ? 'Falta receber' : 'Falta pagar'}</AppText>
            <Money value={total} variant="hero" />
          </Card>
          {list.length === 0 ? (
            <EmptyState icon="checkmark-done-outline" title="Tudo em dia!" text={receive ? 'Nenhum cliente está devendo.' : 'Nenhuma conta para pagar.'} />
          ) : list.map((t) => {
            const due = t.due_date || t.date;
            return (
              <Card key={t.id} onPress={() => navigation.navigate('ReceivableDetail', { id: t.id })} style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <AppText weight="bold" style={{ flex: 1 }} numberOfLines={1}>{t.counterpart || t.description || t.category}</AppText>
                  <Money value={t.amount} />
                </View>
                <AppText variant="small" color={c.textMuted}>{`${t.description || t.category || ''} · vence ${dateShort(due)}`}</AppText>
                <Badge label={dueLabel(due)} tone={dueTone(due) === 'red' ? 'red' : 'purple'} />
                <Button title={receive ? 'Marcar como recebido' : 'Marcar como pago'} variant="outline" small onPress={() => setTarget(t)} />
              </Card>
            );
          })}
        </>
      )}
      <ConfirmDialog
        visible={Boolean(target)} danger={false} icon="cash-outline"
        title={receive ? `Recebeu ${target ? `R$ ${target.amount.toFixed(2).replace('.', ',')}` : ''}?` : 'Já pagou esta conta?'}
        message={receive ? `De ${target?.counterpart || 'cliente'}. O valor entra no seu dinheiro de hoje.` : 'O valor sai do seu dinheiro de hoje.'}
        confirmLabel={receive ? 'Sim, recebi' : 'Sim, paguei'} cancelLabel="Ainda não" onConfirm={settle} onCancel={() => setTarget(null)}
      />
    </Screen>
  );
}
