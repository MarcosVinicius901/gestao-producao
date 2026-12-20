import React from 'react';
import { Pressable, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { SyncStatus } from '../../components/layout/SyncStatus';
import { AppText, Avatar, Card, Icon } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

const MENU = [
  ['Produção', 'leaf-outline', 'Production'],
  ['Estoque', 'cube-outline', 'Stock'],
  ['Meu dinheiro', 'wallet-outline', 'Money'],
  ['A receber e a pagar', 'swap-vertical-outline', 'Receivables'],
  ['Clientes', 'people-outline', 'Customers'],
  ['Fornecedores', 'storefront-outline', 'Suppliers'],
  ['Ajuda', 'help-circle-outline', 'Help'],
  ['Configurações', 'settings-outline', 'Settings'],
];

export function MoreScreen({ navigation }) {
  const c = useTheme().colors;
  const { user } = useAuth();
  return (
    <Screen tabTitle="Mais">
      <SyncStatus />
      <Card onPress={() => navigation.navigate('Profile')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar name={user?.name} uri={user?.photo} size={52} />
        <View style={{ flex: 1 }}>
          <AppText variant="label">{user?.name}</AppText>
          <AppText variant="small" color={c.textMuted}>{user?.business_name || 'Toque para ver seu perfil'}</AppText>
        </View>
        <Icon name="chevron-forward" size={20} color={c.textMuted} />
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
        {MENU.map(([label, icon, route]) => (
          <Pressable
            key={route + label} accessibilityRole="button" onPress={() => navigation.navigate(route)}
            style={({ pressed }) => ({ width: '48.5%', minHeight: 104, backgroundColor: c.surface, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 10, opacity: pressed ? 0.85 : 1 })}
          >
            <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={icon} size={22} color={c.primary} />
            </View>
            <AppText variant="small" weight="bold" align="center">{label}</AppText>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
