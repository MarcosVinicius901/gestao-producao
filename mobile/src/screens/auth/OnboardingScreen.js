import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Icon } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { ONBOARDING } from '../../constants/strings';

export function OnboardingScreen({ navigation }) {
  const c = useTheme().colors;
  const { markOnboardingSeen } = useAuth();
  const [index, setIndex] = useState(0);
  const slide = ONBOARDING[index];
  const last = index === ONBOARDING.length - 1;

  const finish = async () => {
    await markOnboardingSeen();
    navigation.replace('Login');
  };

  return (
    <Screen
      hideBack
      scroll={false}
      right={null}
      footer={<Button title={last ? 'Começar' : 'Próximo'} onPress={last ? finish : () => setIndex(index + 1)} />}
    >
      <View style={{ alignItems: 'flex-end' }}>
        <Pressable accessibilityRole="button" onPress={finish} hitSlop={12} style={{ minHeight: 40, justifyContent: 'center' }}>
          <AppText weight="bold" color={c.primary}>Pular</AppText>
        </Pressable>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 }}>
        <View style={{ width: 230, height: 230, borderRadius: 115, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 150, height: 150, borderRadius: 75, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={slide.icon} set="mci" size={80} color={c.primary} />
          </View>
        </View>
        <AppText variant="title" align="center" style={{ marginTop: 16 }}>{slide.title}</AppText>
        <AppText align="center" color={c.textMuted}>{slide.text}</AppText>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {ONBOARDING.map((_, i) => (
            <View key={i} style={{ width: i === index ? 26 : 10, height: 10, borderRadius: 5, backgroundColor: i === index ? c.primaryDark : '#C4C4C4' }} />
          ))}
        </View>
      </View>
    </Screen>
  );
}
