import React, { useState } from 'react';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button } from '../../components/common';
import { TextField } from '../../components/forms';
import { authService } from '../../services/authService';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import { friendlyMessage, errorCode } from '../../utils/errors';
import { isPasswordValid } from '../../utils/validators';

export function ChangePasswordScreen({ navigation }) {
  const c = useTheme().colors;
  const toast = useToast();
  const [form, setForm] = useState({ current: '', next: '', repeat: '' });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    if (!form.current) return setError('Digite a senha de hoje.');
    if (!isPasswordValid(form.next)) return setError('Use pelo menos 6 letras ou números.');
    if (form.next !== form.repeat) return setError('As senhas novas não são iguais.');
    setSaving(true);
    setError(null);
    try {
      await authService.changePassword(form.current, form.next);
      toast.show('Senha alterada!');
      navigation.goBack();
    } catch (e) {
      setError(errorCode(e) === 'CURRENT_PASSWORD_WRONG' ? 'A senha de hoje não confere.' : friendlyMessage(e));
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  return (
    <Screen title="Alterar senha" footer={<Button title="Salvar nova senha" onPress={save} loading={saving} />}>
      <TextField label="Senha de hoje" value={form.current} onChangeText={set('current')} placeholder="Digite a senha atual" secure />
      <TextField label="Nova senha" value={form.next} onChangeText={set('next')} placeholder="Crie uma nova senha" secure hint="Use pelo menos 6 letras ou números" />
      <TextField label="Repita a nova senha" value={form.repeat} onChangeText={set('repeat')} placeholder="Digite de novo" secure />
      {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
    </Screen>
  );
}
