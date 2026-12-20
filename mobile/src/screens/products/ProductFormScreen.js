import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Card, StepIndicator, Thumb, Icon } from '../../components/common';
import { TextField, MoneyField, SelectField, ChipGroup, QtyStepper, PhotoPicker } from '../../components/forms';
import { productService } from '../../services/productService';
import { useStepBack } from '../../hooks/useStepBack';
import { useTheme } from '../../contexts/ThemeContext';
import { PRODUCT_TYPES, UNITS } from '../../constants/strings';
import { money, qtyUnit } from '../../utils/format';
import { friendlyMessage } from '../../utils/errors';

const EMPTY = { photo: null, name: '', type: '', unit: '', price: 0, cost: 0, stock: 0, minStock: 0 };
const STEP_TITLES = { 1: 'Dados', 2: 'Preço', 3: 'Estoque' };
const unitOptions = UNITS.map((u) => ({ value: u.value, label: u.label }));

/** Cadastro de produto em 3 passos + tela "Produto salvo!". */
export function ProductFormScreen({ navigation }) {
  const c = useTheme().colors;
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(null);
  const [loading, setLoading] = useState(false);
  const goBack = useStepBack(step, setStep);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const unit = UNITS.find((u) => u.value === form.unit)?.short || '';

  const next = () => {
    const e = {};
    if (step === 1) {
      if (!form.name.trim()) e.name = 'Digite o nome do produto.';
      if (!form.type) e.type = 'Escolha o tipo de produto.';
      if (!form.unit) e.unit = 'Diga como você vende.';
    }
    if (step === 2 && !(form.price > 0)) e.price = 'Coloque o preço de venda.';
    setErrors(e);
    if (Object.keys(e).length === 0) setStep(step + 1);
  };

  const save = async () => {
    setLoading(true);
    try {
      const product = await productService.create(form);
      setSaved(product);
    } catch (error) {
      setErrors({ server: friendlyMessage(error) });
    } finally {
      setLoading(false);
    }
  };

  const again = () => {
    setForm(EMPTY);
    setErrors({});
    setSaved(null);
    setStep(1);
  };

  if (saved) {
    return (
      <Screen
        title="Produto salvo!" hideBack
        footer={
          <>
            <Button title="Ver meus produtos" onPress={() => navigation.navigate('Products')} />
            <Button title="Cadastrar outro produto" variant="secondary" onPress={again} />
          </>
        }
      >
        <View style={{ alignItems: 'center', gap: 14, paddingTop: 20 }}>
          <View style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: c.green, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="checkmark" size={56} color={c.white} />
          </View>
          <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center', alignSelf: 'stretch' }}>
            <Thumb photo={saved.photo} type={saved.type} />
            <View style={{ flex: 1 }}>
              <AppText weight="bold">{saved.name}</AppText>
              <AppText variant="small" color={c.green} weight="bold">{money(saved.price)}</AppText>
              <AppText variant="small" color={c.textMuted}>{`Estoque: ${qtyUnit(form.stock, unit)}`}</AppText>
            </View>
          </Card>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      title="Novo produto" onBack={goBack}
      footer={<Button title={step < 3 ? 'Continuar' : 'Salvar produto'} onPress={step < 3 ? next : save} loading={loading} />}
    >
      <StepIndicator total={3} current={step} title={STEP_TITLES[step]} />
      {step === 1 ? (
        <>
          <PhotoPicker variant="bar" value={form.photo} onChange={set('photo')} sheetTitle="Foto do produto" />
          <TextField label="Nome do produto" required value={form.name} onChangeText={set('name')} placeholder="Ex.: Mel de abelha, Bandeja..." error={errors.name} autoCapitalize="sentences" />
          <View>
            <ChipGroup label="Tipo de produto" required options={PRODUCT_TYPES} value={form.type} onChange={set('type')} />
            {errors.type ? <AppText variant="small" color={c.red} weight="semibold" style={{ marginTop: 6 }}>{errors.type}</AppText> : null}
          </View>
          <SelectField label="Como você vende?" required value={form.unit} options={unitOptions} placeholder="Selecione (unidade, kg, dúzia...)" onChange={set('unit')} error={errors.unit} />
        </>
      ) : null}
      {step === 2 ? (
        <>
          <MoneyField label="Preço de venda (cada)" required value={form.price} onChange={set('price')} error={errors.price} />
          <MoneyField label="Custo para produzir (cada)" value={form.cost} onChange={set('cost')} hint="O que você gasta para fazer 1 unidade" />
          <Card tone="soft" style={{ gap: 2 }}>
            <AppText variant="small" color={c.textMuted}>Seu lucro em cada unidade</AppText>
            <AppText variant="money" color={form.price - form.cost < 0 ? c.red : c.green}>{money(form.price - form.cost)}</AppText>
          </Card>
          <AppText variant="small" color={c.textMuted}>No custo, some a matéria-prima, a embalagem e o transporte de 1 unidade.</AppText>
        </>
      ) : null}
      {step === 3 ? (
        <>
          <AppText weight="bold">{`Quantas ${unit === 'un' ? 'unidades' : unit} você tem agora?`}</AppText>
          <QtyStepper value={form.stock} onChange={set('stock')} unit={unit} />
          <AppText weight="bold">{`Avisar quando ficar com menos de quantas ${unit === 'un' ? 'unidades' : unit}?`}</AppText>
          <QtyStepper value={form.minStock} onChange={set('minStock')} unit={unit} />
          <Card style={{ gap: 6 }}>
            <AppText variant="label">Resumo</AppText>
            {[['Produto', form.name], ['Preço', money(form.price)], ['Lucro por unidade', money(form.price - form.cost)]].map(([k, v]) => (
              <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <AppText color={c.textMuted}>{k}</AppText>
                <AppText weight="bold">{v}</AppText>
              </View>
            ))}
          </Card>
          {errors.server ? <AppText color={c.red} weight="semibold">{errors.server}</AppText> : null}
        </>
      ) : null}
    </Screen>
  );
}
