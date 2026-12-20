import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Card, EmptyState, Icon, StepIndicator } from '../../components/common';
import { DateField, QtyStepper, SelectField } from '../../components/forms';
import { productionService } from '../../services/productionService';
import { useStepBack } from '../../hooks/useStepBack';
import { useTheme } from '../../contexts/ThemeContext';
import { friendlyMessage } from '../../utils/errors';
import { money, qty as fmtQty, qtyUnit } from '../../utils/format';
import { unitShort } from '../products/ProductsScreen';

const TITLES = { 1: 'O que fez', 2: 'O que usou', 3: 'Conferir' };

export function ProductionNewScreen({ navigation, route }) {
  const c = useTheme().colors;
  const [step, setStep] = useState(1);
  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [productId, setProductId] = useState(route.params?.productId || null);
  const [quantity, setQuantity] = useState(1);
  const [date, setDate] = useState(Date.now());
  const [used, setUsed] = useState({}); // rawId -> qty
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const goBack = useStepBack(step, setStep);

  useEffect(() => {
    productionService.products().then(setProducts);
    productionService.materials().then(setMaterials);
  }, []);

  const product = products.find((p) => p.id === productId);
  const items = materials.filter((m) => used[m.id] !== undefined).map((raw) => ({ raw, qty: used[raw.id] }));
  const cost = productionService.estimateCost(items);

  const toggle = (raw) =>
    setUsed((u) => {
      const next = { ...u };
      if (next[raw.id] === undefined) next[raw.id] = quantity;
      else delete next[raw.id];
      return next;
    });

  const next1 = () => {
    if (!product) return setError('Escolha o que você produziu.');
    if (!(quantity > 0)) return setError('Informe quanto você produziu.');
    setError(null);
    return setStep(2);
  };

  const confirm = async () => {
    setSaving(true);
    try {
      setResult(await productionService.create({ product, qty: quantity, date, items }));
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const again = () => {
    setResult(null);
    setUsed({});
    setQuantity(1);
    setStep(1);
  };

  if (result) {
    return (
      <Screen
        hideBack title="Produção registrada!"
        footer={
          <>
            <Button title="Ver meu estoque" onPress={() => navigation.navigate('Stock')} />
            <Button title="Registrar outra produção" variant="secondary" onPress={again} />
          </>
        }
      >
        <View style={{ alignItems: 'center', gap: 14, paddingTop: 24 }}>
          <View style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: c.green, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="checkmark" size={70} color={c.white} />
          </View>
          <AppText variant="title" align="center">Produção registrada!</AppText>
          <AppText align="center" color={c.textMuted}>{`O estoque de ${product.name} agora é de ${qtyUnit(result.newStock, unitShort(product.unit))}.`}</AppText>
        </View>
      </Screen>
    );
  }

  const footer =
    step === 1 ? <Button title="Continuar" onPress={next1} />
    : step === 2 ? <Button title="Continuar" onPress={() => setStep(3)} />
    : <Button title="Confirmar produção" variant="success" onPress={confirm} loading={saving} />;

  return (
    <Screen title="Registrar produção" onBack={goBack} footer={footer}>
      <StepIndicator total={3} current={step} title={TITLES[step]} />
      {step === 1 ? (
        <>
          <SelectField
            label="O que você produziu?" required value={productId} placeholder="Escolha o produto"
            options={products.map((p) => ({ value: p.id, label: p.name }))} onChange={setProductId}
            emptyText="Cadastre um produto primeiro."
          />
          <QtyStepper label="Quantidade:" value={quantity} onChange={setQuantity} unit={product ? unitShort(product.unit) : ''} />
          <DateField label="Quando?" value={date} onChange={setDate} />
          {products.length === 0 ? <EmptyState icon="cube-outline" title="Nenhum produto" text="Cadastre um produto para registrar a produção." actionLabel="Cadastrar produto" onAction={() => navigation.replace('ProductForm')} /> : null}
          {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
        </>
      ) : null}
      {step === 2 ? (
        <>
          <AppText color={c.textMuted}>Marque o que você usou. O estoque desses itens vai diminuir.</AppText>
          {materials.length === 0 ? <AppText color={c.textMuted} align="center">Você ainda não cadastrou matéria-prima. Pode pular esta etapa.</AppText> : null}
          {materials.map((raw) => {
            const on = used[raw.id] !== undefined;
            return (
              <Card key={raw.id} style={{ gap: 8, borderWidth: on ? 2 : 0, borderColor: c.primary }}>
                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => toggle(raw)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40 }}>
                  <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: c.primary, backgroundColor: on ? c.primary : c.surface, alignItems: 'center', justifyContent: 'center' }}>
                    {on ? <Icon name="checkmark" size={16} color={c.white} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText weight="bold">{raw.name}</AppText>
                    <AppText variant="caption" color={c.textMuted}>{on ? `Você tem ${qtyUnit(raw.stock, unitShort(raw.unit))}` : 'Toque para marcar'}</AppText>
                  </View>
                </Pressable>
                {on ? <QtyStepper value={used[raw.id]} onChange={(v) => setUsed((u) => ({ ...u, [raw.id]: v }))} unit={unitShort(raw.unit)} /> : null}
              </Card>
            );
          })}
          <Pressable accessibilityRole="button" onPress={() => { setUsed({}); setStep(3); }} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
            <AppText weight="bold" color={c.primary}>Não usei nada / Pular</AppText>
          </Pressable>
        </>
      ) : null}
      {step === 3 ? (
        <>
          <Card style={{ gap: 4 }}>
            <AppText variant="small" color={c.textMuted}>Entra no estoque</AppText>
            <AppText variant="heading" color={c.green}>{`+${fmtQty(quantity)} ${product?.name}`}</AppText>
          </Card>
          <Card style={{ gap: 4 }}>
            <AppText variant="small" color={c.textMuted}>Sai do estoque</AppText>
            {items.length === 0 ? <AppText color={c.textMuted}>Nada</AppText> : (
              <AppText variant="label" color={c.red}>{items.map((i) => `−${fmtQty(i.qty)} ${i.raw.name}`).join(' · ')}</AppText>
            )}
          </Card>
          <Card tone="soft" style={{ gap: 2 }}>
            <AppText variant="small" color={c.textMuted}>Custo estimado</AppText>
            <AppText variant="money">{money(cost)}</AppText>
            <AppText variant="small" color={c.textMuted}>{`${money(quantity > 0 ? cost / quantity : 0)} em cada unidade`}</AppText>
          </Card>
          {error ? <AppText color={c.red} weight="semibold">{error}</AppText> : null}
        </>
      ) : null}
    </Screen>
  );
}
