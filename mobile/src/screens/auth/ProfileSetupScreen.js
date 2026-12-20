import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, OptionRow, StepIndicator } from '../../components/common';
import { TextField, SelectField } from '../../components/forms';
import { useAuth } from '../../contexts/AuthContext';
import { useStepBack } from '../../hooks/useStepBack';
import { useTheme } from '../../contexts/ThemeContext';
import { PRODUCER_KINDS, PRODUCES, STATES } from '../../constants/strings';
import { friendlyMessage } from '../../utils/errors';

export function ProfileSetupScreen({ navigation }) {
  const c = useTheme().colors;
  const { user, saveSetup } = useAuth();
  const [step, setStep] = useState(1);
  const [kind, setKind] = useState(user?.kind || 'Agricultora familiar');
  const [produces, setProduces] = useState(user?.produces || []);
  const [place, setPlace] = useState({ business_name: user?.business_name || '', community: user?.community || '', city: user?.city || '', state: user?.state || '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const goBack = useStepBack(step, setStep);

  const toggle = (item) => setProduces((list) => (list.includes(item) ? list.filter((i) => i !== item) : [...list, item]));

  const finish = async () => {
    setLoading(true);
    setError(null);
    try {
      await saveSetup({ kind, produces, ...place });
      navigation.replace('AllSet');
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const next = step < 3 ? () => setStep(step + 1) : finish;

  return (
    <Screen
      hideBack={step === 1}
      onBack={goBack}
      right={
        <Pressable accessibilityRole="button" onPress={() => navigation.replace('AllSet')} hitSlop={10}>
          <AppText weight="bold" color={c.primary}>Pular</AppText>
        </Pressable>
      }
      title=""
      footer={<Button title={step < 3 ? 'Continuar' : 'Concluir'} onPress={next} loading={loading} />}
    >
      <StepIndicator total={3} current={step} />
      {step === 1 ? (
        <>
          <AppText variant="title" align="center">Quem é você?</AppText>
          <AppText color={c.textMuted} align="center">Escolha a opção que mais combina com você.</AppText>
          <View style={{ gap: 8 }}>
            {PRODUCER_KINDS.map((item) => (
              <OptionRow key={item} label={item} selected={kind === item} onPress={() => setKind(item)} />
            ))}
          </View>
        </>
      ) : null}
      {step === 2 ? (
        <>
          <AppText variant="title" align="center">O que você produz?</AppText>
          <AppText color={c.textMuted} align="center">Pode marcar mais de uma opção.</AppText>
          <View style={{ gap: 8 }}>
            {PRODUCES.map((item) => (
              <OptionRow key={item} multiple label={item} selected={produces.includes(item)} onPress={() => toggle(item)} />
            ))}
          </View>
        </>
      ) : null}
      {step === 3 ? (
        <>
          <AppText variant="title" align="center">Onde você produz?</AppText>
          <AppText color={c.textMuted} align="center">Assim seus comprovantes saem com o nome do seu negócio.</AppText>
          <TextField label="Nome do seu negócio ou grupo" value={place.business_name} onChangeText={(v) => setPlace({ ...place, business_name: v })} placeholder="Ex.: Sítio Boa Esperança" autoCapitalize="words" />
          <TextField label="Comunidade ou localidade" value={place.community} onChangeText={(v) => setPlace({ ...place, community: v })} placeholder="Ex.: Assentamento Nova Vida" autoCapitalize="words" />
          <TextField label="Município" value={place.city} onChangeText={(v) => setPlace({ ...place, city: v })} placeholder="Digite o nome do município" autoCapitalize="words" />
          <SelectField label="Estado" value={place.state} options={STATES.map((s) => ({ value: s, label: s }))} onChange={(v) => setPlace({ ...place, state: v })} />
          {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
        </>
      ) : null}
    </Screen>
  );
}
