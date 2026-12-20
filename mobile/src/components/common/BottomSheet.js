import React from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { useTheme } from '../../contexts/ThemeContext';

export function BottomSheet({ visible, title, onClose, children }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay }} onPress={onClose} />
      <View
        style={{
          backgroundColor: theme.colors.background, borderTopLeftRadius: 22, borderTopRightRadius: 22,
          maxHeight: '82%', paddingBottom: insets.bottom + 12,
        }}
      >
        <View style={{ alignItems: 'center', paddingTop: 8 }}>
          <View style={{ width: 44, height: 5, borderRadius: 3, backgroundColor: theme.colors.border }} />
        </View>
        {title ? <AppText variant="heading" align="center" style={{ paddingVertical: 12, paddingHorizontal: 16 }}>{title}</AppText> : null}
        <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      </View>
    </Modal>
  );
}
