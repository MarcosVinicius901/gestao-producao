import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, ConfirmDialog, ListRow, SwitchRow } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { useTheme } from '../../contexts/ThemeContext';
import { friendlyMessage } from '../../utils/errors';
import { fontFamily } from '../../constants/typography';

const SIZES = [['normal', 'Normal', 16], ['large', 'Grande', 20], ['xlarge', 'Muito grande', 24]];

export function SettingsScreen({ navigation }) {
  const c = useTheme().colors;
  const { settings, update } = useSettings();
  const { deleteAccount } = useAuth();
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    try {
      await deleteAccount();
    } catch (e) {
      setConfirm(false);
      setError(friendlyMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="Configurações" footer={<Button title="Apagar minha conta" variant="danger" onPress={() => setConfirm(true)} />}>
      <AppText weight="bold">Tamanho da letra</AppText>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {SIZES.map(([key, label, size]) => {
          const selected = settings.fontSize === key;
          return (
            <Pressable
              key={key} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => update({ fontSize: key })}
              style={{ flex: 1, minHeight: 78, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? c.primaryLight : c.surface, borderWidth: selected ? 2 : 1, borderColor: selected ? c.primary : c.border }}
            >
              <AppText style={{ fontFamily: fontFamily.bold, fontSize: size, lineHeight: size * 1.3 }} color={selected ? c.primary : c.text}>Aa</AppText>
              <AppText variant="caption" weight="semibold">{label}</AppText>
            </Pressable>
          );
        })}
      </View>
      <SwitchRow label="Letras e cores com mais contraste" hint="Ajuda a ler melhor" value={settings.highContrast} onValueChange={(v) => update({ highContrast: v })} />
      <SwitchRow label="Avisar quando algo estiver acabando" hint="Estoque baixo" value={settings.alertLowStock} onValueChange={(v) => update({ alertLowStock: v })} />
      <SwitchRow label="Avisar quando uma conta vencer" hint="A receber e a pagar" value={settings.alertDueBills} onValueChange={(v) => update({ alertDueBills: v })} />
      <View style={{ borderRadius: 12, overflow: 'hidden' }}>
        <ListRow icon="lock-closed-outline" label="Alterar minha senha" onPress={() => navigation.navigate('ChangePassword')} />
        <ListRow icon="shield-checkmark-outline" label="Termos de uso e privacidade" onPress={() => navigation.navigate('Terms')} last />
      </View>
      {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
      <ConfirmDialog
        visible={confirm} loading={busy} title="Apagar sua conta?"
        message="Todas as suas vendas, produtos e dados serão apagados para sempre. Precisa de internet."
        confirmLabel="Sim, apagar tudo" cancelLabel="Não, manter" onConfirm={remove} onCancel={() => setConfirm(false)}
      />
    </Screen>
  );
}
