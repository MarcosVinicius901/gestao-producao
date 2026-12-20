import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Avatar, ConfirmDialog, ListRow } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { useSync } from '../../contexts/SyncContext';
import { useTheme } from '../../contexts/ThemeContext';
import { countPending } from '../../sync';

export function ProfileScreen({ navigation }) {
  const c = useTheme().colors;
  const { user, signOut } = useAuth();
  const { syncNow } = useSync();
  const [confirm, setConfirm] = useState(false);
  const [unsent, setUnsent] = useState(0);
  const [busy, setBusy] = useState(false);

  const ask = async () => {
    setBusy(true);
    await syncNow(); // tenta enviar o que falta antes de sair
    setUnsent(await countPending());
    setBusy(false);
    setConfirm(true);
  };

  return (
    <Screen title="Meu perfil" contentStyle={{ gap: 14 }}>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Avatar name={user?.name} uri={user?.photo} size={96} />
        <AppText variant="title" style={{ marginTop: 6 }}>{user?.name}</AppText>
        <AppText color={c.textMuted}>{user?.email || user?.phone}</AppText>
      </View>
      <View style={{ borderRadius: 12, overflow: 'hidden' }}>
        <ListRow icon="person-outline" label="Meus dados" onPress={() => navigation.navigate('MyData')} />
        <ListRow icon="storefront-outline" label="Meu negócio" onPress={() => navigation.navigate('MyBusiness')} />
        <ListRow icon="settings-outline" label="Configurações" onPress={() => navigation.navigate('Settings')} />
        <ListRow icon="help-circle-outline" label="Ajuda" onPress={() => navigation.navigate('Help')} />
        <ListRow icon="information-circle-outline" label="Sobre o app" onPress={() => navigation.navigate('About')} last />
      </View>
      <View style={{ borderRadius: 12, overflow: 'hidden' }}>
        <ListRow icon="log-out-outline" label="Sair da conta" color={c.red} onPress={busy ? undefined : ask} last />
      </View>
      <ConfirmDialog
        visible={confirm} icon="log-out-outline"
        title="Sair da conta?"
        message={unsent > 0
          ? `Atenção: ${unsent} ${unsent === 1 ? 'anotação ainda não foi enviada' : 'anotações ainda não foram enviadas'} por falta de internet e ${unsent === 1 ? 'será perdida' : 'serão perdidas'} se você sair agora.`
          : 'Você precisará entrar de novo com seu e-mail ou telefone.'}
        confirmLabel="Sim, sair" cancelLabel="Não, ficar"
        onConfirm={async () => { setConfirm(false); await signOut(); }} onCancel={() => setConfirm(false)}
      />
    </Screen>
  );
}
