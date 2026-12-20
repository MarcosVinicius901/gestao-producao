import React from 'react';
import { Image, Pressable, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { APP } from '../../config/app';

export function AboutScreen({ navigation }) {
  const c = useTheme().colors;
  return (
    <Screen title="Sobre o app">
      <View style={{ alignItems: 'center', gap: 6, paddingTop: 10 }}>
        <Image source={require('../../../assets/images/logo.png')} style={{ width: 110, height: 110, borderRadius: 55 }} />
        <AppText variant="title" align="center">{APP.name}</AppText>
        <AppText color={c.textMuted}>{APP.subtitle}</AppText>
        <AppText weight="bold" color={c.primary}>{`Versão ${APP.version}`}</AppText>
      </View>
      <AppText align="center" color={c.textMuted}>
        Aplicativo feito para ajudar agricultoras, pescadoras, extrativistas, ribeirinhas, quilombolas, indígenas e todas as mulheres do campo a cuidar da sua produção, das vendas e do dinheiro.
      </AppText>
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Terms')} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
        <AppText weight="bold" color={c.primary}>Termos de uso e privacidade</AppText>
      </Pressable>
      <AppText variant="small" align="center" color={c.textMuted}>{`Desenvolvido por: ${APP.developedBy}`}</AppText>
    </Screen>
  );
}
