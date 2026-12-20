import React from 'react';
import { View } from 'react-native';
import { AppText, Button, Icon } from '../../components/common';
import { colors } from '../../constants/colors';

/** Bloco "Sem internet no momento" para telas que precisam de internet (entrar, criar conta...). */
export function OfflineView({ onRetry, loading }) {
  return (
    <View style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}>
      <View style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="cloud-offline-outline" size={56} color={colors.primary} />
      </View>
      <AppText variant="title" align="center">Sem internet no momento</AppText>
      <AppText align="center" color={colors.textMuted}>Confira se o celular está com sinal ou ligado no Wi-Fi e tente de novo.</AppText>
      <Button title="Tentar de novo" onPress={onRetry} loading={loading} style={{ alignSelf: 'stretch', marginTop: 8 }} />
    </View>
  );
}
