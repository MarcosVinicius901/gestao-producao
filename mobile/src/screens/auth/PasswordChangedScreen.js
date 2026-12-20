import React from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Icon } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';

export function PasswordChangedScreen({ navigation }) {
  const c = useTheme().colors;
  return (
    <Screen hideBack scroll={false} footer={<Button title="Entrar" onPress={() => navigation.popToTop()} />}
      contentStyle={{ justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: c.green, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="checkmark" size={72} color={c.white} />
      </View>
      <AppText variant="title" align="center">{'Senha alterada\ncom sucesso!'}</AppText>
      <AppText align="center" color={c.textMuted}>Agora você já pode entrar no app com a nova senha.</AppText>
    </Screen>
  );
}
