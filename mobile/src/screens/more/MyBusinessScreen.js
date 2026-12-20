import React, { useState } from 'react';
import { Image, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button } from '../../components/common';
import { ChipGroup, SelectField, TextField } from '../../components/forms';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useTheme } from '../../contexts/ThemeContext';
import { PRODUCER_KINDS, PRODUCES, STATES } from '../../constants/strings';
import { friendlyMessage } from '../../utils/errors';

export function MyBusinessScreen({ navigation }) {
  const c = useTheme().colors;
  const toast = useToast();
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    business_name: user?.business_name || '', kind: user?.kind || '', community: user?.community || '',
    city: user?.city || '', state: user?.state || '', produces: user?.produces || [],
  });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    if (!form.business_name.trim()) return setError('Digite o nome do negócio ou grupo.');
    setSaving(true);
    try {
      await updateProfile({ ...form, business_name: form.business_name.trim() });
      toast.show('Dados do negócio salvos!');
      navigation.goBack();
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  return (
    <Screen title="Meu negócio" footer={<Button title="Salvar" onPress={save} loading={saving} />}>
      <View style={{ alignItems: 'center' }}>
        <Image source={require('../../../assets/images/logo.png')} style={{ width: 84, height: 84, borderRadius: 42 }} />
      </View>
      <AppText variant="small" color={c.textMuted} align="center">Estes dados aparecem no comprovante de venda.</AppText>
      <TextField label="Nome do negócio ou grupo" required value={form.business_name} onChangeText={set('business_name')} autoCapitalize="words" />
      <SelectField label="Quem produz" value={form.kind} options={PRODUCER_KINDS.map((k) => ({ value: k, label: k }))} onChange={set('kind')} />
      <TextField label="Comunidade" value={form.community} onChangeText={set('community')} autoCapitalize="words" />
      <TextField label="Município" value={form.city} onChangeText={set('city')} autoCapitalize="words" />
      <SelectField label="Estado" value={form.state} options={STATES.map((s) => ({ value: s, label: s }))} onChange={set('state')} />
      <ChipGroup label="O que você produz" multiple options={PRODUCES} value={form.produces} onChange={set('produces')} />
      {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
    </Screen>
  );
}
