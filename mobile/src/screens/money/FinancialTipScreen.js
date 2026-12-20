import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Card, Icon } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { TIPS } from '../../constants/strings';

export function FinancialTipScreen({ navigation }) {
  const c = useTheme().colors;
  const [index, setIndex] = useState(0);
  return (
    <Screen
      title="Dica financeira"
      footer={
        <>
          <Button title="Entendi!" onPress={() => navigation.goBack()} />
          <Button title="Ver outra dica" variant="secondary" onPress={() => setIndex((index + 1) % TIPS.length)} />
        </>
      }
    >
      <Card style={{ alignItems: 'center', gap: 14, paddingVertical: 28 }}>
        <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: c.amber, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="bulb" size={44} color={c.amberText} />
        </View>
        <AppText variant="heading" align="center">{TIPS[index]}</AppText>
      </Card>
    </Screen>
  );
}
