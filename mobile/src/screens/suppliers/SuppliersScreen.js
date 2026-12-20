import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen, RoundAction } from '../../components/layout/Screen';
import { AppText, Avatar, Card, EmptyState, Icon, Loading, SearchBox } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuery } from '../../hooks/useQuery';
import { supplierService } from '../../services/supplierService';

export function SuppliersScreen({ navigation }) {
  const c = useTheme().colors;
  const [search, setSearch] = useState('');
  const { data, loading } = useQuery(() => supplierService.list(search), [search]);

  return (
    <Screen title="Fornecedores" right={<RoundAction icon="add" label="Novo fornecedor" onPress={() => navigation.navigate('SupplierForm')} />}>
      <SearchBox value={search} onChange={setSearch} placeholder="Buscar fornecedor" />
      {loading || !data ? <Loading /> : data.length === 0 ? (
        <EmptyState icon="storefront-outline" title="Nenhum fornecedor ainda" text="Fornecedores são de onde você compra matéria-prima." actionLabel="Cadastrar fornecedor" onAction={() => navigation.navigate('SupplierForm')} />
      ) : data.map((s) => (
        <Card key={s.id} onPress={() => navigation.navigate('SupplierDetail', { id: s.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar name={s.name} />
          <View style={{ flex: 1 }}>
            <AppText weight="bold">{s.name}</AppText>
            {s.sells ? <AppText variant="small" color={c.textMuted}>{`Vende: ${s.sells}`}</AppText> : null}
          </View>
          <Icon name="chevron-forward" size={18} color={c.textMuted} />
        </Card>
      ))}
    </Screen>
  );
}
