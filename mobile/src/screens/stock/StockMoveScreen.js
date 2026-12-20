import React, { useEffect, useState } from 'react';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Card, Chip, Segmented } from '../../components/common';
import { DateField, QtyStepper, SelectField } from '../../components/forms';
import { View } from 'react-native';
import { stockService } from '../../services/stockService';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import { STOCK_REASONS_IN, STOCK_REASONS_OUT } from '../../constants/strings';
import { friendlyMessage } from '../../utils/errors';
import { money } from '../../utils/format';
import { unitShort } from '../products/ProductsScreen';

export function StockMoveScreen({ navigation, route }) {
  const c = useTheme().colors;
  const toast = useToast();
  const params = route.params || {};
  const [direction, setDirection] = useState(params.direction || 'in');
  const [items, setItems] = useState([]);
  const [itemKey, setItemKey] = useState(params.itemId ? `${params.itemType || 'product'}:${params.itemId}` : null);
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState(direction === 'in' ? 'produzi' : 'usei');
  const [date, setDate] = useState(Date.now());
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    stockService.movableItems().then(setItems);
  }, []);

  const changeDirection = (value) => {
    setDirection(value);
    setReason(value === 'in' ? 'produzi' : 'usei');
  };

  const item = items.find((i) => `${i.itemType}:${i.id}` === itemKey);
  const reasons = direction === 'in' ? STOCK_REASONS_IN : STOCK_REASONS_OUT;
  const autoExpense = direction === 'in' && reason === 'comprei' && item?.itemType === 'raw' && item.price > 0;

  const save = async () => {
    if (!item) return setError('Escolha qual item.');
    if (!(qty > 0)) return setError('Informe uma quantidade maior que zero.');
    setSaving(true);
    try {
      await stockService.move({ item, direction, qty, reason, date });
      toast.show('Estoque atualizado!');
      navigation.navigate('StockHistory');
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  return (
    <Screen title="Movimentar estoque" footer={<Button title="Salvar" onPress={save} loading={saving} />}>
      <Segmented
        options={[{ value: 'in', label: 'Entrada (+)', color: c.green }, { value: 'out', label: 'Saída (−)', color: c.red }]}
        value={direction}
        onChange={changeDirection}
      />
      <SelectField
        label="Qual item?" value={itemKey} placeholder="Escolha o item"
        options={items.map((i) => ({ value: `${i.itemType}:${i.id}`, label: i.name, hint: `${i.itemType === 'product' ? 'Produto' : 'Matéria-prima'} · tem ${i.stock} ${unitShort(i.unit)}` }))}
        onChange={setItemKey}
        emptyText="Cadastre um produto ou uma matéria-prima primeiro."
      />
      <QtyStepper label="Quantidade:" value={qty} onChange={setQty} unit={item ? unitShort(item.unit) : ''} />
      <View style={{ gap: 8 }}>
        <AppText weight="bold">Motivo</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {reasons.map((r) => <Chip key={r.value} label={r.label} selected={reason === r.value} onPress={() => setReason(r.value)} />)}
        </View>
      </View>
      <DateField label="Data" value={date} onChange={setDate} />
      {autoExpense ? (
        <Card tone="soft"><AppText variant="small" color={c.primary} weight="semibold">{`O gasto de ${money(qty * item.price)} será anotado em Meu dinheiro.`}</AppText></Card>
      ) : null}
      {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
    </Screen>
  );
}
