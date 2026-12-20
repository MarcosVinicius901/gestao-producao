import React, { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, CheckBox, Card } from '../../components/common';
import { TextField } from '../../components/forms';
import { OfflineView } from '../system/OfflineView';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { settingsRepository } from '../../repositories/settingsRepository';
import { isNetworkError, friendlyMessage } from '../../utils/errors';
import { errorCode } from '../../utils/errors';

export function LoginScreen({ navigation }) {
  const c = useTheme().colors;
  const { signIn } = useAuth();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState(null);
  const [offline, setOffline] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    settingsRepository.get('remember_login', '').then((saved) => saved && setLogin(saved));
  }, []);

  const submit = async () => {
    setError(null);
    setOffline(false);
    if (!login.trim() || !password) {
      setError('E-mail, telefone ou senha incorretos. Confira e tente de novo.');
      return;
    }
    setLoading(true);
    try {
      await settingsRepository.set('remember_login', remember ? login.trim() : '');
      await signIn(login.trim(), password);
    } catch (e) {
      if (isNetworkError(e)) setOffline(true);
      else setError(errorCode(e) === 'INVALID_CREDENTIALS' ? 'E-mail, telefone ou senha incorretos. Confira e tente de novo.' : friendlyMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen hideBack contentStyle={{ gap: 14 }}>
      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <Image source={require('../../../assets/images/logo.png')} style={{ width: 110, height: 110, borderRadius: 55 }} />
      </View>
      {offline ? (
        <OfflineView onRetry={submit} loading={loading} />
      ) : (
        <>
          {error ? (
            <Card style={{ backgroundColor: c.redLight }}>
              <AppText color={c.red} weight="semibold">{error}</AppText>
            </Card>
          ) : null}
          <TextField
            label="E-mail ou telefone"
            value={login}
            onChangeText={setLogin}
            placeholder="Digite seu e-mail ou telefone"
            autoCapitalize="none"
            keyboardType="email-address"
            error={error ? ' ' : undefined}
          />
          <TextField label="Senha" value={password} onChangeText={setPassword} placeholder="Digite sua senha" secure error={error ? ' ' : undefined} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <CheckBox checked={remember} onChange={setRemember} label="Lembrar de mim" />
            <Pressable accessibilityRole="button" onPress={() => navigation.navigate('ForgotPassword')} hitSlop={10}>
              <AppText variant="small" weight="bold" color={c.primary}>Esqueceu a senha?</AppText>
            </Pressable>
          </View>
          <Button title="Entrar" onPress={submit} loading={loading} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: c.border }} />
            <AppText color={c.textMuted}>ou</AppText>
            <View style={{ flex: 1, height: 1, backgroundColor: c.border }} />
          </View>
          <Button title="Criar conta" variant="secondary" onPress={() => navigation.navigate('Register')} />
        </>
      )}
    </Screen>
  );
}
