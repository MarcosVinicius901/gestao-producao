import React, { useState } from 'react';
import { Pressable } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, CheckBox } from '../../components/common';
import { TextField, PhotoPicker } from '../../components/forms';
import { OfflineView } from '../system/OfflineView';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { isNetworkError, friendlyMessage } from '../../utils/errors';
import { isEmail, isPasswordValid, isPhone } from '../../utils/validators';
import { phoneMask } from '../../utils/format';

export function RegisterScreen({ navigation }) {
  const c = useTheme().colors;
  const { signUp } = useAuth();
  const [form, setForm] = useState({ photo: null, name: '', phone: '', email: '', password: '' });
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState({});
  const [offline, setOffline] = useState(false);
  const [loading, setLoading] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Digite seu nome.';
    if (!form.phone && !form.email) e.contact = 'Informe pelo menos o telefone ou o e-mail.';
    if (form.phone && !isPhone(form.phone)) e.phone = 'Confira o telefone, com DDD.';
    if (form.email && !isEmail(form.email)) e.email = 'Confira o e-mail digitado.';
    if (!isPasswordValid(form.password)) e.password = 'Use pelo menos 6 letras ou números.';
    if (!accepted) e.terms = 'Aceite os Termos de Uso para continuar.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    setLoading(true);
    setOffline(false);
    try {
      await signUp({ ...form, name: form.name.trim(), email: form.email.trim() });
    } catch (e) {
      if (isNetworkError(e)) setOffline(true);
      else setErrors({ server: friendlyMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen title="Criar conta" footer={offline ? null : <Button title="Cadastrar" onPress={submit} loading={loading} />}>
      {offline ? (
        <OfflineView onRetry={submit} loading={loading} />
      ) : (
        <>
          <AppText align="center" weight="bold">Vamos começar! Preencha seus dados.</AppText>
          <PhotoPicker value={form.photo} onChange={set('photo')} sheetTitle="Foto do perfil" />
          <TextField label="Nome completo" required value={form.name} onChangeText={set('name')} placeholder="Digite seu nome" error={errors.name} autoCapitalize="words" />
          <TextField label="Telefone (WhatsApp)" value={form.phone} onChangeText={(t) => set('phone')(phoneMask(t))} placeholder="(00) 00000-0000" keyboardType="phone-pad" error={errors.phone} />
          <TextField
            label="E-mail" value={form.email} onChangeText={set('email')} placeholder="Digite seu e-mail" keyboardType="email-address" autoCapitalize="none"
            error={errors.email || errors.contact} hint="Informe pelo menos o telefone ou o e-mail"
          />
          <TextField label="Senha" required value={form.password} onChangeText={set('password')} placeholder="Crie uma senha" secure error={errors.password} />
          <CheckBox checked={accepted} onChange={setAccepted}>
            <Pressable style={{ flex: 1 }} onPress={() => navigation.navigate('Terms')}>
              <AppText variant="small">
                {'Li e aceito os '}
                <AppText variant="small" weight="bold" color={c.primary}>Termos de Uso</AppText>
                {' e a '}
                <AppText variant="small" weight="bold" color={c.primary}>Política de Privacidade</AppText>
              </AppText>
            </Pressable>
          </CheckBox>
          {errors.terms ? <AppText variant="small" color={c.red} weight="semibold">{errors.terms}</AppText> : null}
          {errors.server ? <AppText color={c.red} weight="semibold">{errors.server}</AppText> : null}
        </>
      )}
    </Screen>
  );
}
