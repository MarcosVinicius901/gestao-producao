import React, { useEffect, useState } from 'react';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button } from '../../components/common';
import { TextField } from '../../components/forms';
import { supplierService } from '../../services/supplierService';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import { phoneMask } from '../../utils/format';
import { friendlyMessage } from '../../utils/errors';

export function SupplierFormScreen({ navigation, route }) {
  const c = useTheme().colors;
  const toast = useToast();
  const id = route.params?.id;
  const [form, setForm] = useState({ name: '', phone: '', sells: '', place: '', note: '' });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    if (id) supplierService.summary(id).then((d) => d && setForm({ name: d.supplier.name, phone: d.supplier.phone || '', sells: d.supplier.sells || '', place: d.supplier.place || '', note: d.supplier.note || '' }));
  }, [id]);

  const save = async () => {
    if (!form.name.trim()) return setError('Digite o nome do fornecedor.');
    setSaving(true);
    try {
      if (id) await supplierService.update(id, form);
      else await supplierService.create(form);
      toast.show('Fornecedor salvo!');
      navigation.goBack();
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  return (
    <Screen title={id ? 'Editar fornecedor' : 'Novo fornecedor'} footer={<Button title="Salvar fornecedor" onPress={save} loading={saving} />}>
      <TextField label="Nome" required value={form.name} onChangeText={set('name')} placeholder="Pessoa, loja ou cooperativa" autoCapitalize="words" />
      <TextField label="Telefone" value={form.phone} onChangeText={(t) => set('phone')(phoneMask(t))} placeholder="(00) 00000-0000" keyboardType="phone-pad" />
      <TextField label="O que vende" value={form.sells} onChangeText={set('sells')} placeholder="Ex.: frascos, palha, sementes" />
      <TextField label="Cidade ou comunidade" value={form.place} onChangeText={set('place')} placeholder="Onde fica" autoCapitalize="words" />
      <TextField label="Observação" value={form.note} onChangeText={set('note')} placeholder="Ex.: entrega na sexta" multiline />
      {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
    </Screen>
  );
}
