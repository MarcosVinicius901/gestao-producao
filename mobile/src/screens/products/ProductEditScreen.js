import React, { useEffect, useState } from 'react';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Loading } from '../../components/common';
import { TextField, MoneyField, SelectField, ChipGroup, QtyStepper, PhotoPicker } from '../../components/forms';
import { productService } from '../../services/productService';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import { PRODUCT_TYPES, UNITS } from '../../constants/strings';
import { friendlyMessage } from '../../utils/errors';

export function ProductEditScreen({ navigation, route }) {
  const c = useTheme().colors;
  const toast = useToast();
  const { id } = route.params;
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    productService.get(id).then((p) => p && setForm({ photo: p.photo, name: p.name, type: p.type || '', unit: p.unit, price: p.price, cost: p.cost, minStock: p.min_stock }));
  }, [id]);

  if (!form) return <Screen title="Editar produto"><Loading /></Screen>;
  const unit = UNITS.find((u) => u.value === form.unit)?.short || '';

  const save = async () => {
    if (!form.name.trim()) return setError('Digite o nome do produto.');
    if (!(form.price > 0)) return setError('Coloque o preço de venda.');
    setSaving(true);
    try {
      await productService.update(id, form);
      toast.show('Produto atualizado!');
      navigation.goBack();
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  return (
    <Screen title="Editar produto" footer={<Button title="Salvar mudanças" onPress={save} loading={saving} />}>
      <PhotoPicker variant="cover" value={form.photo} onChange={set('photo')} sheetTitle="Foto do produto" />
      <TextField label="Nome" value={form.name} onChangeText={set('name')} autoCapitalize="sentences" />
      <ChipGroup label="Tipo" options={PRODUCT_TYPES} value={form.type} onChange={set('type')} />
      <SelectField label="Vendido por" value={form.unit} options={UNITS.map((u) => ({ value: u.value, label: u.label }))} onChange={set('unit')} />
      <MoneyField label="Preço de venda" value={form.price} onChange={set('price')} />
      <MoneyField label="Custo para produzir" value={form.cost} onChange={set('cost')} />
      <QtyStepper label="Avisar com menos de" value={form.minStock} onChange={set('minStock')} unit={unit} />
      {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
    </Screen>
  );
}
