import React from 'react';
import { View } from 'react-native';
import { AppText } from '../common/AppText';
import { Icon } from '../common/Icon';
import { useNetwork } from '../../contexts/NetworkContext';
import { useSync } from '../../contexts/SyncContext';
import { useTheme } from '../../contexts/ThemeContext';

/** Aviso discreto: sem internet / dados esperando para enviar / enviando. */
export function SyncStatus() {
  const c = useTheme().colors;
  const { online } = useNetwork();
  const { pending, syncing } = useSync();

  let icon = null;
  let text = null;
  if (!online) {
    icon = 'cloud-offline-outline';
    text = pending ? `Sem internet. ${pending} ${pending === 1 ? 'anotação será enviada' : 'anotações serão enviadas'} depois.` : 'Sem internet. Pode usar o app normalmente.';
  } else if (syncing) {
    icon = 'sync-outline';
    text = 'Guardando seus dados com segurança...';
  } else if (pending > 0) {
    icon = 'cloud-upload-outline';
    text = 'Seus dados serão enviados em instantes.';
  }
  if (!text) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.amber, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 }}>
      <Icon name={icon} size={18} color={c.amberText} />
      <AppText variant="small" color={c.amberText} weight="semibold" style={{ flex: 1 }}>{text}</AppText>
    </View>
  );
}
