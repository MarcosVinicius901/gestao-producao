import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Chip } from '../../components/common';
import { DateField, MoneyField, SelectField, TextField } from '../../components/forms';
import { SwitchRow } from '../../components/common/SwitchRow';
import { moneyService } from '../../services/moneyService';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import { EXPENSE_TYPES, INCOME_TYPES, PAYMENT_METHODS } from '../../constants/strings';
import { addDays } from '../../utils/format';
import { friendlyMessage } from '../../utils/errors';

/** Anotar um gasto (kind = 'gasto') ou uma entrada (kind = 'entrada'). */
export function TransactionFormScreen({ navigation, route }) {
  const c = useTheme().colors;
  const toast = useToast();
  const kind = route.params?.kind || 'gasto';
  const isExpense = kind === 'gasto';
  const categories = isExpense ? EXPENSE_TYPES : INCOME_TYPES;
  const [form, setForm] = useState({ amount: 0, category: categories[0], description: '', date: Date.now(), paymentMethod: 'dinheiro', pending: false, dueDate: addDays(Date.now(), 7) });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const methods = PAYMENT_METHODS.filter((m) => m.value !== 'fiado').map((m) => ({ value: m.value, label: m.label }));

  const save = async () => {
    if (!(form.amount > 0)) return setError('Digite quanto foi.');
    setSaving(true);
    try {
      await moneyService.add({ kind, ...form });
      toast.show('Anotado!');
      navigation.goBack();
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  return (
    <Screen
      title={isExpense ? 'Anotar um gasto' : 'Anotar entrada'}
      footer={<Button title={isExpense ? 'Salvar gasto' : 'Salvar entrada'} variant={isExpense ? 'destructive' : 'success'} onPress={save} loading={saving} />}
    >
      <MoneyField label="Quanto foi?" value={form.amount} onChange={set('amount')} />
      <View style={{ gap: 8 }}>
        <AppText weight="bold">{isExpense ? 'Tipo de gasto' : 'Tipo de entrada'}</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {categories.map((cat) => <Chip key={cat} label={cat} selected={form.category === cat} color={isExpense ? c.red : c.green} onPress={() => set('category')(cat)} />)}
        </View>
      </View>
      <TextField label="Descrição (opcional)" value={form.description} onChangeText={set('description')} placeholder={isExpense ? 'Ex.: Frascos de vidro' : 'Ex.: Venda de bandejas'} />
      <DateField label="Data" value={form.date} onChange={set('date')} />
      <SwitchRow label={isExpense ? 'Ainda não paguei' : 'Ainda não recebi'} hint={isExpense ? 'Fica em A pagar' : 'Fica em A receber'} value={form.pending} onValueChange={set('pending')} />
      {form.pending ? (
        <DateField label={isExpense ? 'Quando vai pagar?' : 'Quando vai receber?'} value={form.dueDate} onChange={set('dueDate')} allowFuture />
      ) : (
        <SelectField label="Forma de pagamento" value={form.paymentMethod} options={methods} onChange={set('paymentMethod')} />
      )}
      {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
    </Screen>
  );
}
