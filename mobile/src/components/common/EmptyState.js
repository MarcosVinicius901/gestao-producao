import React from 'react';
import { View } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';
import { useTheme } from '../../contexts/ThemeContext';

export function EmptyState({ icon = 'leaf-outline', iconSet, title, text, actionLabel, onAction }) {
  const c = useTheme().colors;
  return (
    <View style={{ alignItems: 'center', paddingVertical: 36, paddingHorizontal: 12, gap: 12 }}>
      <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} set={iconSet} size={44} color={c.primary} />
      </View>
      <AppText variant="heading" align="center">{title}</AppText>
      {text ? <AppText color={c.textMuted} align="center">{text}</AppText> : null}
      {actionLabel ? <Button title={actionLabel} onPress={onAction} style={{ alignSelf: 'stretch', marginTop: 8 }} /> : null}
    </View>
  );
}
