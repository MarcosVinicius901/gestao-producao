import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainTabs } from './MainTabs';
import { LowStockScreen } from '../screens/home/LowStockScreen';
import { ProductDetailScreen } from '../screens/products/ProductDetailScreen';
import { ProductFormScreen } from '../screens/products/ProductFormScreen';
import { ProductEditScreen } from '../screens/products/ProductEditScreen';
import { StockScreen } from '../screens/stock/StockScreen';
import { StockMoveScreen } from '../screens/stock/StockMoveScreen';
import { StockHistoryScreen } from '../screens/stock/StockHistoryScreen';
import { RawMaterialFormScreen } from '../screens/stock/RawMaterialFormScreen';
import { RawMaterialDetailScreen } from '../screens/stock/RawMaterialDetailScreen';
import { ProductionScreen } from '../screens/production/ProductionScreen';
import { ProductionNewScreen } from '../screens/production/ProductionNewScreen';
import { SaleDetailScreen } from '../screens/sales/SaleDetailScreen';
import { ReceiptScreen } from '../screens/sales/ReceiptScreen';
import { NewSaleScreen } from '../screens/sales/NewSaleScreen';
import { CustomersScreen } from '../screens/customers/CustomersScreen';
import { CustomerDetailScreen } from '../screens/customers/CustomerDetailScreen';
import { CustomerFormScreen } from '../screens/customers/CustomerFormScreen';
import { SuppliersScreen } from '../screens/suppliers/SuppliersScreen';
import { SupplierDetailScreen } from '../screens/suppliers/SupplierDetailScreen';
import { SupplierFormScreen } from '../screens/suppliers/SupplierFormScreen';
import { MoneyScreen } from '../screens/money/MoneyScreen';
import { TransactionFormScreen } from '../screens/money/TransactionFormScreen';
import { ReceivablesScreen } from '../screens/money/ReceivablesScreen';
import { ReceivableDetailScreen } from '../screens/money/ReceivableDetailScreen';
import { FinancialTipScreen } from '../screens/money/FinancialTipScreen';
import { DateRangeScreen } from '../screens/reports/DateRangeScreen';
import { ProfileScreen } from '../screens/more/ProfileScreen';
import { MyDataScreen } from '../screens/more/MyDataScreen';
import { ChangePasswordScreen } from '../screens/more/ChangePasswordScreen';
import { MyBusinessScreen } from '../screens/more/MyBusinessScreen';
import { SettingsScreen } from '../screens/more/SettingsScreen';
import { AboutScreen } from '../screens/more/AboutScreen';
import { TermsScreen } from '../screens/auth/TermsScreen';
import { HelpScreen } from '../screens/help/HelpScreen';
import { HelpGuideScreen } from '../screens/help/HelpGuideScreen';
import { FaqScreen } from '../screens/help/FaqScreen';

const Stack = createNativeStackNavigator();

const SCREENS = {
  LowStock: LowStockScreen,
  ProductDetail: ProductDetailScreen,
  ProductForm: ProductFormScreen,
  ProductEdit: ProductEditScreen,
  Stock: StockScreen,
  StockMove: StockMoveScreen,
  StockHistory: StockHistoryScreen,
  RawMaterialForm: RawMaterialFormScreen,
  RawMaterialDetail: RawMaterialDetailScreen,
  Production: ProductionScreen,
  ProductionNew: ProductionNewScreen,
  SaleDetail: SaleDetailScreen,
  Receipt: ReceiptScreen,
  NewSale: NewSaleScreen,
  Customers: CustomersScreen,
  CustomerDetail: CustomerDetailScreen,
  CustomerForm: CustomerFormScreen,
  Suppliers: SuppliersScreen,
  SupplierDetail: SupplierDetailScreen,
  SupplierForm: SupplierFormScreen,
  Money: MoneyScreen,
  TransactionForm: TransactionFormScreen,
  Receivables: ReceivablesScreen,
  ReceivableDetail: ReceivableDetailScreen,
  FinancialTip: FinancialTipScreen,
  DateRange: DateRangeScreen,
  Profile: ProfileScreen,
  MyData: MyDataScreen,
  ChangePassword: ChangePasswordScreen,
  MyBusiness: MyBusinessScreen,
  Settings: SettingsScreen,
  About: AboutScreen,
  Terms: TermsScreen,
  Help: HelpScreen,
  HelpGuide: HelpGuideScreen,
  Faq: FaqScreen,
};

/** App completo, depois de entrar. */
export function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Tabs" component={MainTabs} />
      {Object.entries(SCREENS).map(([name, component]) => (
        <Stack.Screen key={name} name={name} component={component} />
      ))}
    </Stack.Navigator>
  );
}
