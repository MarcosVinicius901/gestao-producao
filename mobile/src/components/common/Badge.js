import React from 'react';
import { View } from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '../../contexts/ThemeContext';

/** tone: green | amber | red | purple | gray */
export function Badge({ label, tone = 'gray' }) {
  const c = useTheme().colors;
  const map = {
    green: { bg: c.greenLight, fg: c.green },
    amber: { bg: c.amber, fg: c.amberText },
    red: { bg: c.redLight, fg: c.red },
    purple: { bg: c.primaryLight, fg: c.primary },
    gray: { bg: '#E4E4E4', fg: '#444' },
  }[tone];
  return (
    <View style={{ backgroundColor: map.bg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, alignSelf: 'flex-start' }}>
      <AppText variant="caption" weight="bold" color={map.fg}>{label}</AppText>
    </View>
  );
}
