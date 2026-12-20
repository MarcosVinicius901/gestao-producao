import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen, RoundAction } from '../../components/layout/Screen';
import { AppText, Avatar, Card, EmptyState, Icon, Loading, SearchBox } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuery } from '../../hooks/useQuery';
import { customerService } from '../../services/customerService';
import { money, pluralize } from '../../utils/format';

export function CustomersScreen({ navigation }) {
  const c = useTheme().colors;
  const [search, setSearch] = useState('');
  const { data, loading } = useQuery(() => customerService.list(search), [search]);

  return (
    <Screen title="Clientes" right={<RoundAction icon="add" label="Novo cliente" onPress={() => navigation.navigate('CustomerForm')} />}>
      <SearchBox value={search} onChange={setSearch} placeholder="Buscar cliente" />
      {loading || !data ? <Loading /> : data.length === 0 ? (
        <EmptyState icon="people-outline" title="Nenhum cliente ainda" text="Cadastre quem compra de você para anotar vendas e fiados." actionLabel="Cadastrar cliente" onAction={() => navigation.navigate('CustomerForm')} />
      ) : (
        <>
          {data.map((x) => (
            <Card key={x.id} onPress={() => navigation.navigate('CustomerDetail', { id: x.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar name={x.name} />
              <View style={{ flex: 1 }}>
                <AppText weight="bold">{x.name}</AppText>
                <AppText variant="small" color={x.owed > 0 ? c.red : c.textMuted} weight={x.owed > 0 ? 'bold' : 'regular'}>
                  {x.owed > 0 ? `A receber ${money(x.owed)}` : x.place || x.phone || ''}
                </AppText>
              </View>
              <Icon name="chevron-forward" size={18} color={c.textMuted} />
            </Card>
          ))}
          <AppText align="center" variant="small" color={c.textMuted}>{`${pluralize(data.length, 'cliente cadastrado', 'clientes cadastrados')}`}</AppText>
        </>
      )}
    </Screen>
  );
}
