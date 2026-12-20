import React from 'react';
import { View } from 'react-native';
import { AppText, Button, Icon } from '../../components/common';
import { Screen } from '../../components/layout/Screen';
import { openWhatsApp } from '../../utils/linking';
import { APP } from '../../config/app';
import { colors } from '../../constants/colors';

export function ErrorView({ onRetry }) {
  return (
    <Screen hideBack scroll={false} contentStyle={{ justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: colors.redLight, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="alert-circle-outline" size={56} color={colors.red} />
      </View>
      <AppText variant="title" align="center">Ops! Algo deu errado</AppText>
      <AppText align="center" color={colors.textMuted}>Não foi culpa sua. Tente de novo em alguns minutos.</AppText>
      <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 16 }}>
        <Button title="Tentar de novo" onPress={onRetry} />
        <Button title="Falar com a gente" variant="secondary" onPress={() => openWhatsApp(APP.whatsappSupport, 'Olá! Preciso de ajuda com o app Gestão da Produção.')} />
      </View>
    </Screen>
  );
}
