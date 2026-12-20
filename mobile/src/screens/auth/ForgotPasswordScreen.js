import React, { useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Card } from '../../components/common';
import { TextField } from '../../components/forms';
import { OfflineView } from '../system/OfflineView';
import { authService } from '../../services/authService';
import { useStepBack } from '../../hooks/useStepBack';
import { useTheme } from '../../contexts/ThemeContext';
import { isNetworkError, friendlyMessage } from '../../utils/errors';
import { isLoginValid, isPasswordValid } from '../../utils/validators';
import { fontFamily } from '../../constants/typography';

function CodeBoxes({ value, onChange }) {
  const c = useTheme().colors;
  const ref = useRef(null);
  return (
    <Pressable onPress={() => ref.current?.focus()} style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
      {Array.from({ length: 6 }, (_, i) => (
        <View
          key={i}
          style={{
            width: 46, height: 58, borderRadius: 10, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center',
            borderWidth: 2, borderColor: i === value.length ? c.primary : c.border,
          }}
        >
          <AppText variant="heading">{value[i] || ''}</AppText>
        </View>
      ))}
      <TextInput
        ref={ref}
        accessibilityLabel="Código de 6 números"
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        maxLength={6}
        autoFocus
        style={{ position: 'absolute', opacity: 0, width: '100%', height: '100%', fontFamily: fontFamily.regular }}
      />
    </Pressable>
  );
}

export function ForgotPasswordScreen({ navigation }) {
  const c = useTheme().colors;
  const [step, setStep] = useState(1);
  const [login, setLogin] = useState('');
  const [code, setCode] = useState('');
  const [debugCode, setDebugCode] = useState(null);
  const [resetToken, setResetToken] = useState(null);
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState(null);
  const [offline, setOffline] = useState(false);
  const [loading, setLoading] = useState(false);
  const goBack = useStepBack(step, setStep);

  const run = async (action) => {
    setError(null);
    setOffline(false);
    setLoading(true);
    try {
      await action();
    } catch (e) {
      if (isNetworkError(e)) setOffline(true);
      else setError(friendlyMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const sendCode = () =>
    run(async () => {
      if (!isLoginValid(login)) throw new Error('Digite um e-mail ou telefone válido.');
      const result = await authService.requestResetCode(login.trim());
      setDebugCode(result.debug_code || null);
      setCode('');
      setStep(2);
    });

  const confirmCode = () =>
    run(async () => {
      const result = await authService.verifyResetCode(login.trim(), code);
      setResetToken(result.reset_token);
      setStep(3);
    });

  const savePassword = () =>
    run(async () => {
      if (!isPasswordValid(password)) throw new Error('Use pelo menos 6 letras ou números.');
      if (password !== repeat) throw new Error('As senhas não são iguais. Digite de novo.');
      await authService.resetPassword(resetToken, password);
      navigation.replace('PasswordChanged');
    });

  const retry = step === 1 ? sendCode : step === 2 ? confirmCode : savePassword;

  const footer =
    step === 1 ? <Button title="Enviar código" onPress={sendCode} loading={loading} />
    : step === 2 ? <Button title="Continuar" onPress={confirmCode} loading={loading} disabled={code.length < 6} />
    : <Button title="Salvar nova senha" onPress={savePassword} loading={loading} />;

  return (
    <Screen title="" onBack={goBack} footer={offline ? null : footer}>
      {offline ? (
        <OfflineView onRetry={retry} loading={loading} />
      ) : (
        <>
          {step === 1 ? (
            <>
              <AppText variant="title">Esqueceu a senha?</AppText>
              <AppText color={c.textMuted}>Sem problema! Informe seu e-mail ou telefone e enviaremos um código para você criar uma nova senha.</AppText>
              <TextField label="E-mail ou telefone" value={login} onChangeText={setLogin} placeholder="Digite seu e-mail ou telefone" autoCapitalize="none" keyboardType="email-address" />
            </>
          ) : null}
          {step === 2 ? (
            <>
              <AppText variant="title">Digite o código</AppText>
              <AppText color={c.textMuted}>{`Enviamos um código de 6 números para ${login}.`}</AppText>
              {debugCode ? (
                <Card tone="amber"><AppText variant="small" color={c.amberText} weight="bold">{`Modo de teste: o código é ${debugCode}`}</AppText></Card>
              ) : null}
              <CodeBoxes value={code} onChange={setCode} />
              <Pressable accessibilityRole="button" onPress={sendCode} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
                <AppText weight="bold" color={c.primary}>Não chegou? Reenviar código</AppText>
              </Pressable>
            </>
          ) : null}
          {step === 3 ? (
            <>
              <AppText variant="title">Crie uma nova senha</AppText>
              <AppText color={c.textMuted}>Escolha uma senha fácil de lembrar.</AppText>
              <TextField label="Nova senha" value={password} onChangeText={setPassword} placeholder="Crie uma senha" secure hint="Use pelo menos 6 letras ou números" />
              <TextField label="Repita a nova senha" value={repeat} onChangeText={setRepeat} placeholder="Digite a senha de novo" secure />
            </>
          ) : null}
          {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
        </>
      )}
    </Screen>
  );
}
