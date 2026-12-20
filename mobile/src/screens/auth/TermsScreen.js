import React from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Card, Icon } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { TERMS } from '../../constants/strings';

export function TermsScreen({ navigation }) {
  const c = useTheme().colors;
  return (
    <Screen title="Termos e privacidade" footer={<Button title="Entendi" onPress={() => navigation.goBack()} />}>
      {TERMS.map(([title, text], index) => (
        <Card key={title} style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name={['shield-checkmark-outline', 'eye-off-outline', 'document-text-outline', 'hand-left-outline'][index]} size={22} color={c.primary} />
            <AppText variant="label">{title}</AppText>
          </View>
          <AppText color={c.textMuted}>{text}</AppText>
        </Card>
      ))}
    </Screen>
  );
}
