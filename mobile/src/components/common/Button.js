import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { useTheme } from '../../contexts/ThemeContext';
import { dimensions } from '../../constants/dimensions';

/** variant: primary | secondary | danger | success | soft | outline */
export function Button({ title, onPress, icon, iconSet, variant = 'primary', loading, disabled, style, small }) {
  const theme = useTheme();
  const c = theme.colors;
  const palette = {
    primary: { bg: c.primaryDark, fg: c.white, border: c.primaryDark },
    secondary: { bg: c.surface, fg: c.text, border: c.border },
    danger: { bg: c.surface, fg: c.red, border: c.red },
    success: { bg: c.green, fg: c.white, border: c.green },
    soft: { bg: c.primaryLight, fg: c.primary, border: c.primaryLight },
    outline: { bg: c.surface, fg: c.primary, border: c.primary },
    destructive: { bg: c.red, fg: c.white, border: c.red },
  }[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={inactive ? undefined : onPress}
      style={({ pressed }) => [
        {
          minHeight: small ? 44 : dimensions.buttonHeight,
          borderRadius: dimensions.radius,
          backgroundColor: inactive ? c.disabled : palette.bg,
          borderWidth: theme.borderWidth,
          borderColor: inactive ? c.disabled : palette.border,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          paddingHorizontal: 16,
          opacity: pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {icon ? <Icon name={icon} set={iconSet} size={20} color={inactive ? '#777' : palette.fg} /> : null}
          <AppText weight="bold" color={inactive ? '#777' : palette.fg} align="center" style={{ flexShrink: 1 }}>
            {title}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}
