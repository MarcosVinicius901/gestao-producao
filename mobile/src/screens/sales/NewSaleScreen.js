import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import {
  AppText, Avatar, Button, Card, CheckBox, Icon, Money, OptionRow, StepIndicator, Thumb,
} from '../../components/common';
import { DateField, QtyStepper } from '../../components/forms';
import { customerService } from '../../services/customerService';
import { productionService } from '../../services/productionService';
import { saleService } from '../../services/saleService';
import { receiptService } from '../../services/receiptService';
import { useStepBack } from '../../hooks/useStepBack';
import { useTheme } from '../../contexts/ThemeContext';
import { PAYMENT_METHODS } from '../../constants/strings';
import { fontFamily } from '../../constants/typography';
import { friendlyMessage } from '../../utils/errors';
import { addDays, money, qty as fmtQty, qtyUnit } from '../../utils/format';
import { unitShort } from '../products/ProductsScreen';

const TITLES = { 1: 'Cliente', 2: 'Produtos', 3: 'Pagamento', 4: 'Conferir' };

function SearchBox({ value, onChange, placeholder }) {
  const c = useTheme().colors;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.surface, borderRadius: 24, paddingHorizontal: 14, minHeight: 46, borderWidth: 1, borderColor: c.border }}>
      <Icon name="search" size={20} />
      <TextInput accessibilityLabel={placeholder} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor="#8A8A8A" style={{ flex: 1, fontFamily: fontFamily.regular, fontSize: 16, color: c.text }} />
    </View>
  );
}

/** Registrar venda em 5 passos: cliente, produtos, pagamento, conferir e "Venda realizada". */
export function NewSaleScreen({ navigation, route }) {
  const c = useTheme().colors;
  const [step, setStep] = useState(1);
  const [picker, setPicker] = useState(null); // 'customer' | 'product'
  const [search, setSearch] = useState('');
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customer, setCustomer] = useState(null);
  const [walkIn, setWalkIn] = useState(false);
  const [current, setCurrent] = useState({ product: null, qty: 1 });
  const [items, setItems] = useState([]);
  const [method, setMethod] = useState('dinheiro');
  const [dueDate, setDueDate] = useState(addDays(Date.now(), 7));
  const [done, setDone] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const goStepBack = useStepBack(step, setStep);

  const load = async () => {
    const [cs, ps] = await Promise.all([customerService.list(''), productionService.products()]);
    setCustomers(cs);
    setProducts(ps);
    return cs;
  };

  useEffect(() => {
    load().then((cs) => {
      const id = route.params?.customerId;
      if (id) setCustomer(cs.find((x) => x.id === id) || null);
    });
    const unsub = navigation.addListener('focus', () => load());
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = useMemo(() => items.reduce((s, i) => s + i.qty * i.unitPrice, 0), [items]);
  const clear = () => {
    setStep(1); setCustomer(null); setWalkIn(false); setItems([]); setCurrent({ product: null, qty: 1 });
    setMethod('dinheiro'); setDone(null); setError(null);
  };

  const addItem = () => {
    if (!current.product) return setError('Escolha o produto.');
    if (!(current.qty > 0)) return setError('Diga quantos você vendeu.');
    setError(null);
    setItems((list) => {
      const existing = list.find((i) => i.product.id === current.product.id);
      if (existing) return list.map((i) => (i === existing ? { ...i, qty: i.qty + current.qty } : i));
      return [...list, { product: current.product, qty: current.qty, unitPrice: current.product.price }];
    });
    return setCurrent({ product: null, qty: 1 });
  };

  const next = () => {
    setError(null);
    if (step === 1 && !customer && !walkIn) return setError('Escolha o cliente ou marque venda sem cadastro.');
    if (step === 2 && items.length === 0) return setError('Adicione pelo menos um produto à venda.');
    return setStep(step + 1);
  };

  const confirm = async () => {
    setSaving(true);
    try {
      const sale = await saleService.create({ customer: walkIn ? null : customer, items, paymentMethod: method, dueDate });
      setDone(sale);
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const filteredCustomers = customers.filter((x) => x.name.toLowerCase().includes(search.toLowerCase()));
  const filteredProducts = products.filter((x) => x.name.toLowerCase().includes(search.toLowerCase()));
  const openPicker = (kind) => { setSearch(''); setPicker(kind); };

  if (done) {
    return (
      <Screen
        title="Venda realizada" hideBack
        footer={
          <>
            <Button title="Imprimir comprovante" icon="print-outline" onPress={() => navigation.navigate('Receipt', { id: done.id })} />
            <Button title="Compartilhar" icon="share-social-outline" variant="secondary" onPress={() => navigation.navigate('Receipt', { id: done.id, share: true })} />
            <Button title="Nova venda" icon="add" variant="secondary" onPress={clear} />
          </>
        }
      >
        <View style={{ alignItems: 'center', gap: 14, paddingTop: 12 }}>
          <View style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: c.green, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="checkmark" size={72} color={c.white} />
          </View>
          <AppText variant="title" align="center">{'Venda realizada\ncom sucesso!'}</AppText>
          <Card style={{ alignSelf: 'stretch' }}>
            <AppText variant="small" color={c.textMuted}>Total</AppText>
            <Money value={done.total} variant="hero" />
          </Card>
          <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Home')} style={{ minHeight: 44, justifyContent: 'center' }}>
            <AppText weight="bold" color={c.primary}>Voltar ao início</AppText>
          </Pressable>
        </View>
      </Screen>
    );
  }

  if (picker === 'customer') {
    return (
      <Screen title="Registrar Nova Venda" onBack={() => setPicker(null)}>
        <AppText variant="heading">Escolher o cliente</AppText>
        <SearchBox value={search} onChange={setSearch} placeholder="Buscar cliente" />
        <Button title="Cadastrar novo cliente" icon="person-add-outline" variant="soft" onPress={() => navigation.navigate('CustomerForm')} />
        {filteredCustomers.map((x) => (
          <Card key={x.id} onPress={() => { setCustomer(x); setWalkIn(false); setPicker(null); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar name={x.name} />
            <View style={{ flex: 1 }}>
              <AppText weight="bold">{x.name}</AppText>
              <AppText variant="small" color={c.textMuted}>{x.phone || x.place || ''}</AppText>
            </View>
          </Card>
        ))}
        {filteredCustomers.length === 0 ? <AppText align="center" color={c.textMuted}>Nenhum cliente encontrado.</AppText> : null}
      </Screen>
    );
  }

  if (picker === 'product') {
    return (
      <Screen title="Registrar Nova Venda" onBack={() => setPicker(null)}>
        <AppText variant="heading">Escolher o produto</AppText>
        <SearchBox value={search} onChange={setSearch} placeholder="Buscar produto" />
        {filteredProducts.map((p) => (
          <Card key={p.id} onPress={() => { setCurrent({ product: p, qty: 1 }); setPicker(null); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Thumb photo={p.photo} type={p.type} size={50} />
            <View style={{ flex: 1 }}>
              <AppText weight="bold">{p.name}</AppText>
              <AppText variant="small" color={c.green} weight="bold">{`${money(p.price)}${p.unit !== 'un' ? ` / ${unitShort(p.unit)}` : ''}`}</AppText>
              <AppText variant="small" color={c.textMuted}>{`Estoque: ${qtyUnit(p.stock, unitShort(p.unit))}`}</AppText>
            </View>
          </Card>
        ))}
        {filteredProducts.length === 0 ? <AppText align="center" color={c.textMuted}>Nenhum produto encontrado. Cadastre produtos na aba Produtos.</AppText> : null}
      </Screen>
    );
  }

  const stockWarning = current.product && current.qty > current.product.stock
    ? `Atenção: você tem só ${qtyUnit(current.product.stock, unitShort(current.product.unit))} em estoque.` : null;

  const footer =
    step === 4 ? <Button title="Confirmar venda" variant="success" onPress={confirm} loading={saving} />
    : <Button title="Continuar" onPress={next} />;

  return (
    <Screen title="Registrar Nova Venda" onBack={goStepBack} footer={footer}>
      <StepIndicator total={5} current={step} title={TITLES[step]} />
      {step === 1 ? (
        <>
          <AppText weight="bold">Cliente</AppText>
          <Pressable
            accessibilityRole="button"
            onPress={() => openPicker('customer')}
            style={{ flexDirection: 'row', alignItems: 'center', minHeight: 50, paddingHorizontal: 12, backgroundColor: c.surface, borderRadius: 10, borderWidth: 1, borderColor: walkIn ? c.disabled : c.border }}
          >
            <AppText style={{ flex: 1 }} color={customer && !walkIn ? c.text : '#8A8A8A'}>{customer && !walkIn ? customer.name : 'Selecionar o cliente'}</AppText>
            <Icon name="chevron-down" size={20} />
          </Pressable>
          <Card><CheckBox checked={walkIn} onChange={(v) => { setWalkIn(v); if (v) setCustomer(null); }} label="Cliente sem cadastro (venda avulsa)" /></Card>
          <Button title="Cadastrar novo cliente" icon="person-add-outline" variant="soft" onPress={() => navigation.navigate('CustomerForm')} />
        </>
      ) : null}
      {step === 2 ? (
        <>
          <AppText weight="bold">Produto</AppText>
          <Pressable
            accessibilityRole="button"
            onPress={() => openPicker('product')}
            style={{ flexDirection: 'row', alignItems: 'center', minHeight: 50, paddingHorizontal: 12, backgroundColor: c.surface, borderRadius: 10, borderWidth: 1, borderColor: c.border }}
          >
            <AppText style={{ flex: 1 }} color={current.product ? c.text : '#8A8A8A'}>{current.product ? current.product.name : 'Escolher o produto'}</AppText>
            <Icon name="chevron-down" size={20} />
          </Pressable>
          <QtyStepper label="Quantidade:" value={current.qty} onChange={(v) => setCurrent((cur) => ({ ...cur, qty: v }))} unit={current.product ? unitShort(current.product.unit) : ''} />
          {stockWarning ? <AppText variant="small" color={c.amberText} weight="semibold">{stockWarning}</AppText> : null}
          <Button title="Adicionar à venda" icon="add" variant="outline" onPress={addItem} />
          {items.length > 0 ? (
            <Card style={{ gap: 8 }}>
              <AppText variant="label">Na venda</AppText>
              {items.map((i) => (
                <View key={i.product.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <AppText weight="bold">{`${fmtQty(i.qty)} × ${i.product.name}`}</AppText>
                    <AppText variant="small" color={c.textMuted}>{`${money(i.unitPrice)} cada`}</AppText>
                  </View>
                  <Money value={i.qty * i.unitPrice} />
                  <Pressable accessibilityRole="button" accessibilityLabel={`Tirar ${i.product.name}`} onPress={() => setItems((l) => l.filter((x) => x !== i))} hitSlop={10}>
                    <Icon name="close-circle" size={24} color={c.red} />
                  </Pressable>
                </View>
              ))}
              <View style={{ height: 1, backgroundColor: '#E5E5E5' }} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <AppText variant="label">Total</AppText>
                <Money value={total} tone="green" variant="heading" />
              </View>
            </Card>
          ) : null}
        </>
      ) : null}
      {step === 3 ? (
        <>
          <AppText variant="heading">{walkIn || !customer ? 'Como o cliente pagou?' : 'Como a cliente pagou?'}</AppText>
          {PAYMENT_METHODS.map((m) => (
            <OptionRow key={m.value} label={m.label} hint={m.hint} icon={m.icon} selected={method === m.value} onPress={() => setMethod(m.value)} />
          ))}
          {method === 'fiado' ? <DateField label="Quando vai receber?" value={dueDate} onChange={setDueDate} allowFuture format={(ms) => new Date(ms).toLocaleDateString('pt-BR')} /> : null}
          {method === 'fiado' && walkIn ? <AppText variant="small" color={c.amberText} weight="semibold">Dica: para anotar fiado, é melhor escolher um cliente cadastrado.</AppText> : null}
        </>
      ) : null}
      {step === 4 ? (
        <>
          <Card style={{ gap: 8 }}>
            {[['Cliente', walkIn ? 'Cliente sem cadastro' : customer?.name], ['Pagamento', receiptService.methodLabel(method)]].map(([k, v]) => (
              <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <AppText color={c.textMuted}>{k}</AppText>
                <AppText weight="bold">{v}</AppText>
              </View>
            ))}
            {method === 'fiado' ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <AppText color={c.textMuted}>Vai receber em</AppText>
                <AppText weight="bold">{new Date(dueDate).toLocaleDateString('pt-BR')}</AppText>
              </View>
            ) : null}
            <AppText color={c.textMuted}>Produtos</AppText>
            {items.map((i) => (
              <View key={i.product.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <AppText weight="bold" style={{ flex: 1 }}>{`${fmtQty(i.qty)} × ${i.product.name}`}</AppText>
                <Money value={i.qty * i.unitPrice} />
              </View>
            ))}
            <View style={{ height: 1, backgroundColor: '#E5E5E5' }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <AppText variant="heading">Total</AppText>
              <Money value={total} tone="green" variant="money" />
            </View>
          </Card>
          <AppText align="center" color={c.textMuted}>Confira se está tudo certo. Se precisar mudar, toque em voltar.</AppText>
        </>
      ) : null}
      {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
    </Screen>
  );
}
