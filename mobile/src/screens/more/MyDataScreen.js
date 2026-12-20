import React, { useState } from 'react';
import { Pressable } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button } from '../../components/common';
import { PhotoPicker, TextField } from '../../components/forms';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import { friendlyMessage } from '../../utils/errors';
import { isEmail, isPhone } from '../../utils/validators';
import { phoneMask } from '../../utils/format';

export function MyDataScreen({ navigation }) {
  const c = useTheme().colors;
  const toast = useToast();
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ photo: user?.photo || null, name: user?.name || '', phone: phoneMask(user?.phone || ''), email: user?.email || '' });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    if (!form.name.trim()) return setError('Digite seu nome.');
    if (!form.phone && !form.email) return setError('Informe pelo menos o telefone ou o e-mail.');
    if (form.phone && !isPhone(form.phone)) return setError('Confira o telefone, com DDD.');
    if (form.email && !isEmail(form.email)) return setError('Confira o e-mail digitado.');
    setSaving(true);
    setError(null);
    try {
      await updateProfile({ name: form.name.trim(), phone: form.phone, email: form.email.trim(), photo: form.photo });
      toast.show('Dados salvos!');
      navigation.goBack();
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  return (
    <Screen title="Meus dados" footer={<Button title="Salvar" onPress={save} loading={saving} />}>
      <PhotoPicker value={form.photo} onChange={set('photo')} label="Trocar foto" sheetTitle="Foto do perfil" />
      <TextField label="Nome completo" required value={form.name} onChangeText={set('name')} autoCapitalize="words" />
      <TextField label="Telefone (WhatsApp)" value={form.phone} onChangeText={(t) => set('phone')(phoneMask(t))} keyboardType="phone-pad" placeholder="(00) 00000-0000" />
      <TextField label="E-mail" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" placeholder="Digite seu e-mail" />
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('ChangePassword')} style={{ minHeight: 44, justifyContent: 'center' }}>
        <AppText weight="bold" color={c.primary}>Alterar minha senha</AppText>
      </Pressable>
      {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
    </Screen>
  );
}
