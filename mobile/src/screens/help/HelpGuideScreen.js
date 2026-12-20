import React from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Card } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { HELP_GUIDES } from '../../constants/strings';

export function HelpGuideScreen({ navigation, route }) {
  const c = useTheme().colors;
  const guide = HELP_GUIDES.find((g) => g.id === route.params?.id) || HELP_GUIDES[0];
  return (
    <Screen title={guide.title} footer={<Button title="Entendi" onPress={() => navigation.goBack()} />}>
      {guide.steps.map(([title, text], index) => (
        <Card key={title} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.primaryDark, alignItems: 'center', justifyContent: 'center' }}>
            <AppText weight="bold" color={c.white}>{String(index + 1)}</AppText>
          </View>
          <View style={{ flex: 1 }}>
            <AppText weight="bold">{title}</AppText>
            <AppText variant="small" color={c.textMuted}>{text}</AppText>
          </View>
        </Card>
      ))}
    </Screen>
  );
}
