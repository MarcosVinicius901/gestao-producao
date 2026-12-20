import React from 'react';
import { Modal, View } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';
import { useTheme } from '../../contexts/ThemeContext';

export function ConfirmDialog({
  visible, title, message, confirmLabel, cancelLabel, onConfirm, onCancel, danger = true, icon = 'warning-outline', loading,
}) {
  const c = useTheme().colors;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: c.overlay, justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: c.surface, borderRadius: 18, padding: 20, gap: 12 }}>
          <View style={{ alignSelf: 'center', width: 60, height: 60, borderRadius: 30, backgroundColor: danger ? c.redLight : c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={icon} size={30} color={danger ? c.red : c.primary} />
          </View>
          <AppText variant="heading" align="center">{title}</AppText>
          {message ? <AppText color={c.textMuted} align="center">{message}</AppText> : null}
          <Button title={confirmLabel} onPress={onConfirm} loading={loading} variant={danger ? 'destructive' : 'primary'} style={{ marginTop: 6 }} />
          <Button title={cancelLabel} onPress={onCancel} variant="secondary" />
        </View>
      </View>
    </Modal>
  );
}
