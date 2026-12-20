import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../components/common/Icon';
import { useTheme } from '../contexts/ThemeContext';
import { fontFamily } from '../constants/typography';
import { HomeScreen } from '../screens/home/HomeScreen';
import { ProductsScreen } from '../screens/products/ProductsScreen';
import { SalesScreen } from '../screens/sales/SalesScreen';
import { ReportsScreen } from '../screens/reports/ReportsScreen';
import { MoreScreen } from '../screens/more/MoreScreen';

const Tab = createBottomTabNavigator();

const TABS = [
  ['Home', 'Início', 'home-outline', 'home', HomeScreen],
  ['Products', 'Produtos', 'cube-outline', 'cube', ProductsScreen],
  ['Sales', 'Vendas', 'bag-handle-outline', 'bag-handle', SalesScreen],
  ['Reports', 'Relatórios', 'document-text-outline', 'document-text', ReportsScreen],
  ['More', 'Mais', 'menu-outline', 'menu', MoreScreen],
];

/** Menu de baixo: Início, Produtos, Vendas, Relatórios, Mais. */
export function MainTabs() {
  const theme = useTheme();
  const c = theme.colors;
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.text,
        tabBarLabelStyle: { fontFamily: fontFamily.semibold, fontSize: Math.round(11.5 * theme.fontScale) },
        tabBarStyle: { backgroundColor: c.surface, height: 64 + insets.bottom, paddingBottom: insets.bottom + 6, paddingTop: 6, borderTopColor: '#DDD' },
      }}
    >
      {TABS.map(([name, label, outline, filled, component]) => (
        <Tab.Screen
          key={name}
          name={name}
          component={component}
          options={{
            tabBarLabel: label,
            tabBarAccessibilityLabel: label,
            tabBarIcon: ({ focused }) => (
              <View style={{ width: 52, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? c.primaryLight : 'transparent' }}>
                <Icon name={focused ? filled : outline} size={22} color={focused ? c.primary : c.text} />
              </View>
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}
