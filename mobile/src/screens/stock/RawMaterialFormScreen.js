import React, { useState } from 'react';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button } from '../../components/common';
import { TextField, MoneyField, QtyStepper, SelectField } from '../../components/forms';
import { stockService } from '../../services/stockService';
import { supplierService } from '../../services/supplierService';
import { useQuery } from '../../hooks/useQuery';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import { UNITS } from '../../constants/strings';
import { friendlyMessage } from '../../utils/errors';

export function RawMaterialFormScreen({ navigation }) {
  const c = useTheme().colors;
  const toast = useToast();
  const [form, setForm] = useState({ name: '', unit: '', stock: 0, price: 0, minStock: 0, supplierId: null });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const { data: suppliers } = useQuery(() => supplierService.list(''));
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const unit = UNITS.find((u) => u.value === form.unit)?.short || '';

  const save = async () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Digite o que é.';
    if (!form.unit) e.unit = 'Diga como é medido.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      const raw = await stockService.createRaw(form);
      if (form.minStock > 0) await stockService.updateRaw(raw.id, { min_stock: form.minStock });
      toast.show('Matéria-prima salva!');
      navigation.goBack();
    } catch (error) {
      setErrors({ server: friendlyMessage(error) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen title="Nova matéria-prima" footer={<Button title="Salvar" onPress={save} loading={saving} />}>
      <TextField label="O que é?" required value={form.name} onChangeText={set('name')} placeholder="Ex.: Frascos de vidro, palha, linha..." error={errors.name} autoCapitalize="sentences" />
      <SelectField label="Medido em" required value={form.unit} options={UNITS.map((u) => ({ value: u.value, label: u.label }))} placeholder="Selecione (unidade, kg, litro...)" onChange={set('unit')} error={errors.unit} />
      <QtyStepper label="Quanto você tem agora?" value={form.stock} onChange={set('stock')} unit={unit} inline={false} />
      <MoneyField label="Quanto pagou em cada?" value={form.price} onChange={set('price')} />
      <QtyStepper label="Avisar quando ficar com menos de" value={form.minStock} onChange={set('minStock')} unit={unit} inline={false} />
      <SelectField
        label="Onde comprou? (opcional)" value={form.supplierId} placeholder="Selecione o fornecedor"
        options={(suppliers || []).map((s) => ({ value: s.id, label: s.name }))} onChange={set('supplierId')}
        emptyText="Cadastre um fornecedor no menu Mais."
      />
      {errors.server ? <AppText color={c.red} weight="semibold">{errors.server}</AppText> : null}
    </Screen>
  );
}
