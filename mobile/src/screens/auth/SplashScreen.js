import React from 'react';
import { Image, StatusBar, View } from 'react-native';
import { AppText } from '../../components/common';
import { APP } from '../../config/app';
import { colors } from '../../constants/colors';

export function SplashScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.primaryDark, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 }}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <Image source={require('../../../assets/images/logo.png')} style={{ width: 150, height: 150, borderRadius: 75 }} />
      <AppText variant="title" color={colors.white} align="center" style={{ marginTop: 24 }}>{APP.name}</AppText>
      <AppText color="#D7CCF5" align="center">{APP.subtitle}</AppText>
    </View>
  );
}
