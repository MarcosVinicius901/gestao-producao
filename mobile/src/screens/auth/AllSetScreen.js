import React from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Icon } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { firstName } from '../../utils/format';

export function AllSetScreen() {
  const c = useTheme().colors;
  const { user, finishSetup } = useAuth();
  return (
    <Screen
      hideBack
      scroll={false}
      contentStyle={{ justifyContent: 'center', alignItems: 'center' }}
      footer={
        <>
          <Button title="Ir para o início" onPress={() => finishSetup(null)} />
          <Button title="Cadastrar meu 1º produto" variant="secondary" onPress={() => finishSetup('ProductForm')} />
        </>
      }
    >
      <View style={{ width: 130, height: 130, borderRadius: 65, backgroundColor: c.green, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="checkmark" size={80} color={c.white} />
      </View>
      <AppText variant="title" align="center">{`Tudo pronto,\n${firstName(user?.name)}!`}</AppText>
      <AppText align="center" color={c.textMuted}>Agora você pode cadastrar seus produtos e registrar suas vendas.</AppText>
    </Screen>
  );
}
