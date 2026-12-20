import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '../common/AppText';
import { Icon } from '../common/Icon';
import { useTheme } from '../../contexts/ThemeContext';
import { dimensions } from '../../constants/dimensions';

export function BackButton({ onPress }) {
  const navigation = useNavigation();
  const c = useTheme().colors;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Voltar"
      onPress={onPress || (() => navigation.goBack())}
      style={{ width: dimensions.iconButton, height: dimensions.iconButton, borderRadius: 22, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border }}
    >
      <Icon name="chevron-back" size={24} color={c.text} />
    </Pressable>
  );
}

export function RoundAction({ icon, onPress, label, set }) {
  const c = useTheme().colors;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{ width: dimensions.iconButton, height: dimensions.iconButton, borderRadius: 22, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: c.text }}
    >
      <Icon name={icon} set={set} size={24} color={c.text} />
    </Pressable>
  );
}

/**
 * Tela padrão: cabeçalho com voltar e título, corpo rolável e rodapé fixo para o botão principal.
 * Em telas do menu de baixo use tabTitle (título grande à esquerda, sem botão voltar).
 */
export function Screen({
  title, tabTitle, onBack, hideBack, right, footer, scroll = true, children, contentStyle, background, edges, keyboard = true,
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const bg = background || theme.colors.background;

  const header = tabTitle ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: dimensions.screenPadding, paddingTop: 8, paddingBottom: 8 }}>
      <AppText variant="title" style={{ flex: 1 }}>{tabTitle}</AppText>
      {right}
    </View>
  ) : title !== undefined || !hideBack ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: dimensions.screenPadding, paddingTop: 8, paddingBottom: 8, gap: 8 }}>
      <View style={{ width: dimensions.iconButton }}>{hideBack ? null : <BackButton onPress={onBack} />}</View>
      <AppText variant="heading" align="center" numberOfLines={1} style={{ flex: 1 }}>{title}</AppText>
      <View style={{ width: dimensions.iconButton, alignItems: 'flex-end' }}>{right}</View>
    </View>
  ) : null;

  const body = scroll ? (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[{ padding: dimensions.screenPadding, gap: 14, flexGrow: 1 }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1, padding: dimensions.screenPadding, gap: 14 }, contentStyle]}>{children}</View>
  );

  return (
    <SafeAreaView edges={edges || ['top']} style={{ flex: 1, backgroundColor: bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' && keyboard ? 'padding' : undefined}>
        {header}
        {body}
        {footer ? (
          <View style={{ paddingHorizontal: dimensions.screenPadding, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 12), gap: 10, backgroundColor: bg }}>
            {footer}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
