import React, { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { SyncStatus } from '../../components/layout/SyncStatus';
import { AppText, Avatar, Button, Card, Icon, Loading } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuery } from '../../hooks/useQuery';
import { reportService } from '../../services/reportService';
import { money, firstName, monthName, pluralize } from '../../utils/format';

function Stat({ label, value, sub, color, onPress }) {
  const c = useTheme().colors;
  return (
    <Card onPress={onPress} style={{ width: '48.5%', alignItems: 'center', gap: 2, paddingVertical: 14 }}>
      <AppText variant="small" color={c.textMuted}>{label}</AppText>
      <AppText variant="money" color={color || c.primary} numberOfLines={1} adjustsFontSizeToFit>{value}</AppText>
      <AppText variant="caption" color={c.textMuted}>{sub}</AppText>
    </Card>
  );
}

function Shortcut({ icon, label, onPress }) {
  const c = useTheme().colors;
  return (
    <Card onPress={onPress} style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: 14 }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={22} color={c.primary} />
      </View>
      <AppText variant="small" weight="bold" align="center">{label}</AppText>
    </Card>
  );
}

export function HomeScreen({ navigation }) {
  const c = useTheme().colors;
  const { user, pendingRoute, setPendingRoute } = useAuth();
  const { settings } = useSettings();
  const { data, loading } = useQuery(() => reportService.home());

  // Depois do cadastro, "Cadastrar meu 1º produto" abre a tela certa.
  useEffect(() => {
    if (pendingRoute) {
      navigation.navigate(pendingRoute);
      setPendingRoute(null);
    }
  }, [pendingRoute, navigation, setPendingRoute]);

  return (
    <Screen hideBack background={c.background} edges={['top']} contentStyle={{ padding: 0, gap: 0 }}>
      <View style={{ backgroundColor: c.primaryDark, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 22, flexDirection: 'row', alignItems: 'center', borderBottomLeftRadius: 20, borderBottomRightRadius: 20 }}>
        <View style={{ flex: 1 }}>
          <AppText variant="title" color={c.white}>{`Olá, ${firstName(user?.name)}!`}</AppText>
          <AppText color="#D7CCF5">Que bom ter você por aqui</AppText>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Meu perfil" onPress={() => navigation.navigate('Profile')}>
          <Avatar name={user?.name} uri={user?.photo} size={48} />
        </Pressable>
      </View>
      <View style={{ padding: 16, gap: 14 }}>
        <SyncStatus />
        {loading || !data ? (
          <Loading />
        ) : (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
              <Stat label="Vendas de hoje" value={money(data.todayTotal)} sub={pluralize(data.todayCount, 'venda', 'vendas')} color={c.green} onPress={() => navigation.navigate('Sales', { filter: 'hoje' })} />
              <Stat label="Pedidos" value={String(data.weekOrders)} sub="nesta semana" onPress={() => navigation.navigate('Sales', { filter: 'semana' })} />
              <Stat
                label="Produtos em falta" value={String(data.lowCount)} sub="toque para ver"
                color={data.lowCount > 0 && settings.alertLowStock ? c.red : c.primary} onPress={() => navigation.navigate('LowStock')}
              />
              <Stat label="Lucro do mês" value={money(data.monthProfit)} sub={monthName()} color={data.monthProfit < 0 ? c.red : c.primary} onPress={() => navigation.navigate('Reports')} />
            </View>
            <Button title="Nova venda" icon="add" onPress={() => navigation.navigate('NewSale')} />
            <AppText variant="heading">Atalhos</AppText>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Shortcut icon="leaf-outline" label={'Registrar\nprodução'} onPress={() => navigation.navigate('ProductionNew')} />
              <Shortcut icon="trending-down-outline" label={'Anotar um\ngasto'} onPress={() => navigation.navigate('TransactionForm', { kind: 'gasto' })} />
              <Shortcut icon="cube-outline" label={'Ver meu\nestoque'} onPress={() => navigation.navigate('Stock')} />
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}
