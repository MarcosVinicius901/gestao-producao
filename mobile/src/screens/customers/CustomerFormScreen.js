import React, { useEffect, useState } from 'react';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button } from '../../components/common';
import { TextField } from '../../components/forms';
import { customerService } from '../../services/customerService';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import { phoneMask } from '../../utils/format';
import { friendlyMessage } from '../../utils/errors';

export function CustomerFormScreen({ navigation, route }) {
  const c = useTheme().colors;
  const toast = useToast();
  const id = route.params?.id;
  const [form, setForm] = useState({ name: '', phone: '', place: '', note: '' });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    if (id) customerService.summary(id).then((d) => d && setForm({ name: d.customer.name, phone: d.customer.phone || '', place: d.customer.place || '', note: d.customer.note || '' }));
  }, [id]);

  const save = async () => {
    if (!form.name.trim()) return setError('Digite o nome do cliente.');
    setSaving(true);
    try {
      if (id) await customerService.update(id, form);
      else await customerService.create(form);
      toast.show('Cliente salvo!');
      navigation.goBack();
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  return (
    <Screen title={id ? 'Editar cliente' : 'Novo cliente'} footer={<Button title="Salvar cliente" onPress={save} loading={saving} />}>
      <TextField label="Nome" required value={form.name} onChangeText={set('name')} placeholder="Digite o nome do cliente" autoCapitalize="words" error={error && !form.name.trim() ? error : undefined} />
      <TextField label="Telefone (WhatsApp)" value={form.phone} onChangeText={(t) => set('phone')(phoneMask(t))} placeholder="(00) 00000-0000" keyboardType="phone-pad" />
      <TextField label="Comunidade ou cidade" value={form.place} onChangeText={set('place')} placeholder="Onde mora" autoCapitalize="words" />
      <TextField label="Observação" value={form.note} onChangeText={set('note')} placeholder="Ex.: compra toda semana" multiline />
      {error && form.name.trim() ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
    </Screen>
  );
}
