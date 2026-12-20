import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, BottomSheet, Button, Card, Chip, Icon, ListRow, Loading, Money, PeriodSheet, ProgressBar } from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuery } from '../../hooks/useQuery';
import { reportService } from '../../services/reportService';
import { exportService } from '../../services/exportService';
import { openWhatsApp } from '../../utils/linking';
import { resolvePeriod } from '../../utils/periods';
import { friendlyMessage } from '../../utils/errors';
import { money, moneyShort, qty } from '../../utils/format';

const TABS = [['resumo', 'Resumo'], ['vendas', 'Vendas'], ['producao', 'Produção'], ['dinheiro', 'Dinheiro'], ['estoque', 'Estoque']];
const DAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const PAY_COLORS = { dinheiro: '#4B22A8', pix: '#00924A', cartao: '#2A7DE1', fiado: '#E0A100' };

function Section({ title, children }) {
  return (
    <Card style={{ gap: 10 }}>
      <AppText variant="label">{title}</AppText>
      {children}
    </Card>
  );
}

function BarRow({ label, value, max, text, color }) {
  const c = useTheme().colors;
  return (
    <View style={{ gap: 3 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <AppText variant="small" weight="bold" style={{ flex: 1 }}>{label}</AppText>
        <AppText variant="small" weight="bold" color={c.textMuted}>{text}</AppText>
      </View>
      <ProgressBar value={max ? value / max : 0} color={color || c.primary} height={10} />
    </View>
  );
}

const Empty = ({ text = 'Sem dados neste período.' }) => <AppText color="#777">{text}</AppText>;

function SummaryTab({ r }) {
  const c = useTheme().colors;
  const cells = [['Vendas', money(r.summary.sales), c.text], ['Lucro', money(r.summary.profit), r.summary.profit < 0 ? c.red : c.green], ['Pedidos', String(r.summary.orders), c.text], ['Ticket médio', money(r.summary.ticket), c.text]];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
      {cells.map(([k, v, color]) => (
        <Card key={k} style={{ width: '48.5%', alignItems: 'center', paddingVertical: 18 }}>
          <AppText variant="small" color={c.textMuted}>{k}</AppText>
          <AppText variant="money" color={color} adjustsFontSizeToFit numberOfLines={1}>{v}</AppText>
        </Card>
      ))}
    </View>
  );
}

function SalesTab({ r }) {
  const c = useTheme().colors;
  const { weekdays, top, payments } = r.salesTab;
  const maxDay = Math.max(...weekdays, 1);
  const maxTop = Math.max(...top.map((t) => t.amount), 1);
  const best = weekdays.indexOf(Math.max(...weekdays));
  return (
    <>
      <Section title="Vendas por dia da semana">
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 130 }}>
          {weekdays.map((v, i) => (
            <View key={i} style={{ alignItems: 'center', flex: 1, gap: 4 }}>
              <AppText variant="caption" color={c.textMuted}>{v ? moneyShort(v).replace('R$ ', '') : ''}</AppText>
              <View style={{ width: 22, height: Math.max(4, (v / maxDay) * 90), borderRadius: 4, backgroundColor: v > 0 && i === best ? c.green : c.primary }} />
              <AppText variant="small" weight="bold">{DAYS[i]}</AppText>
            </View>
          ))}
        </View>
      </Section>
      <Section title="Mais vendidos">
        {top.length === 0 ? <Empty /> : top.map((t) => <BarRow key={t.name} label={t.name} value={t.amount} max={maxTop} text={`${qty(t.qty)} ${t.unit}`} />)}
      </Section>
      <Section title="Como pagaram">
        {payments.length === 0 ? <Empty /> : (
          <>
            <View style={{ flexDirection: 'row', height: 18, borderRadius: 9, overflow: 'hidden' }}>
              {payments.map((p) => <View key={p.method} style={{ flex: Math.max(p.percent, 1), backgroundColor: PAY_COLORS[p.method] }} />)}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {payments.map((p) => (
                <View key={p.method} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: PAY_COLORS[p.method] }} />
                  <AppText variant="small" weight="bold">{`${p.label} ${p.percent}%`}</AppText>
                </View>
              ))}
            </View>
          </>
        )}
      </Section>
    </>
  );
}

function ProductionTab({ r }) {
  const c = useTheme().colors;
  const { runs, cost, byProduct, materials } = r.productionTab;
  const maxP = Math.max(...byProduct.map((p) => p.qty), 1);
  const maxM = Math.max(...materials.map((m) => m.qty), 1);
  return (
    <>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card style={{ flex: 1, alignItems: 'center' }}><AppText variant="small" color={c.textMuted}>Produções</AppText><AppText variant="money">{String(runs)}</AppText></Card>
        <Card style={{ flex: 1, alignItems: 'center' }}><AppText variant="small" color={c.textMuted}>Custo total</AppText><AppText variant="money" adjustsFontSizeToFit numberOfLines={1}>{money(cost)}</AppText></Card>
      </View>
      <Section title="Produzido por produto">{byProduct.length === 0 ? <Empty /> : byProduct.map((p) => <BarRow key={p.name} label={p.name} value={p.qty} max={maxP} text={`${qty(p.qty)} ${p.unit}`} />)}</Section>
      <Section title="Mais usada na produção">{materials.length === 0 ? <Empty /> : materials.map((m) => <BarRow key={m.name} label={m.name} value={m.qty} max={maxM} text={`${qty(m.qty)} ${m.unit}`} color="#C98A00" />)}</Section>
    </>
  );
}

function MoneyTab({ r }) {
  const c = useTheme().colors;
  const { income, expense, left, byCategory } = r.moneyTab;
  const max = Math.max(income, expense, 1);
  const maxCat = Math.max(...byCategory.map((x) => x.total), 1);
  return (
    <>
      <Section title="Entrou x Saiu">
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 120 }}>
          {[['Entrou', income, c.green], ['Saiu', expense, c.red]].map(([k, v, color]) => (
            <View key={k} style={{ alignItems: 'center', gap: 4 }}>
              <AppText variant="small" weight="bold">{moneyShort(v)}</AppText>
              <View style={{ width: 50, height: Math.max(4, (v / max) * 80), backgroundColor: color, borderRadius: 6 }} />
              <AppText variant="small">{k}</AppText>
            </View>
          ))}
        </View>
        <AppText weight="bold" align="center" color={left < 0 ? c.red : c.green}>{`Sobrou: ${money(left)}`}</AppText>
      </Section>
      <Section title="Para onde foi o dinheiro">
        {byCategory.length === 0 ? <Empty /> : byCategory.map((x) => <BarRow key={x.category} label={x.category} value={x.total} max={maxCat} text={moneyShort(x.total)} color={c.red} />)}
      </Section>
    </>
  );
}

function StockTab({ r }) {
  const c = useTheme().colors;
  const { value, lowItems } = r.stockTab;
  return (
    <>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card style={{ flex: 1, alignItems: 'center' }}><AppText variant="small" color={c.textMuted}>Valor em estoque</AppText><AppText variant="money" adjustsFontSizeToFit numberOfLines={1}>{money(value)}</AppText></Card>
        <Card style={{ flex: 1, alignItems: 'center' }}><AppText variant="small" color={c.textMuted}>Acabando</AppText><AppText variant="money" color={lowItems.length ? c.red : c.text}>{String(lowItems.length)}</AppText></Card>
      </View>
      <Section title="Itens acabando">
        {lowItems.length === 0 ? <Empty text="Nada acabando agora." /> : lowItems.map((l) => (
          <View key={`${l.kind}-${l.name}`} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText weight="bold" style={{ flex: 1 }}>{l.name}</AppText>
            <AppText weight="bold" color={c.red}>{`${qty(l.stock)} ${l.unit}`}</AppText>
          </View>
        ))}
      </Section>
    </>
  );
}

export function ReportsScreen({ navigation, route }) {
  const c = useTheme().colors;
  const { user } = useAuth();
  const [tab, setTab] = useState('resumo');
  const [periodKey, setPeriodKey] = useState('mes');
  const [custom, setCustom] = useState(null);
  const [sheet, setSheet] = useState(false);
  const [exportSheet, setExportSheet] = useState(false);
  const period = resolvePeriod(periodKey, custom || {});
  const { data: report, loading } = useQuery(() => reportService.build(period), [period.from, period.to]);

  React.useEffect(() => {
    if (route.params?.range) {
      setCustom(route.params.range);
      setPeriodKey('datas');
    }
  }, [route.params?.range]);

  const run = (action) => async () => {
    setExportSheet(false);
    try {
      await action();
    } catch (e) {
      Alert.alert('Não deu certo', friendlyMessage(e));
    }
  };
  const html = () => exportService.reportHtml(report, user?.business_name || user?.name);
  const summaryText = () =>
    `Relatório · ${period.label}\nVendas: ${money(report.summary.sales)}\nLucro: ${money(report.summary.profit)}\nPedidos: ${report.summary.orders}\nTicket médio: ${money(report.summary.ticket)}`;

  return (
    <Screen tabTitle="Relatórios">
      <AppText weight="bold">Período</AppText>
      <Pressable
        accessibilityRole="button" onPress={() => setSheet(true)}
        style={{ flexDirection: 'row', alignItems: 'center', minHeight: 50, paddingHorizontal: 12, backgroundColor: c.surface, borderRadius: 10, borderWidth: 1, borderColor: c.border }}
      >
        <AppText style={{ flex: 1 }}>{period.label}</AppText>
        <Icon name="chevron-down" size={20} />
      </Pressable>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {TABS.map(([k, l]) => <Chip key={k} label={l} selected={tab === k} onPress={() => setTab(k)} />)}
      </View>
      {loading || !report ? <Loading /> : (
        <>
          {tab === 'resumo' ? <SummaryTab r={report} /> : null}
          {tab === 'vendas' ? <SalesTab r={report} /> : null}
          {tab === 'producao' ? <ProductionTab r={report} /> : null}
          {tab === 'dinheiro' ? <MoneyTab r={report} /> : null}
          {tab === 'estoque' ? <StockTab r={report} /> : null}
          <Button title="Exportar Excel" icon="document-text-outline" variant="outline" onPress={run(() => exportService.exportExcel(report))} />
          <Button title="Imprimir" icon="print-outline" variant="outline" onPress={() => setExportSheet(true)} />
        </>
      )}
      <PeriodSheet
        visible={sheet} value={periodKey} onClose={() => setSheet(false)}
        onApply={(key) => { setPeriodKey(key); setSheet(false); }}
        onPickDates={() => { setSheet(false); navigation.navigate('DateRange', { returnTo: 'Reports' }); }}
      />
      <BottomSheet visible={exportSheet} title="Exportar relatório" onClose={() => setExportSheet(false)}>
        <View style={{ borderRadius: 12, overflow: 'hidden' }}>
          <ListRow icon="grid-outline" label="Planilha do Excel" hint="Arquivo .xlsx" onPress={run(() => exportService.exportExcel(report))} />
          <ListRow icon="document-outline" label="Arquivo PDF" hint="Para guardar ou enviar" onPress={run(() => exportService.exportPdf(html(), 'Relatório'))} />
          <ListRow icon="print-outline" label="Imprimir" hint="Em uma impressora" onPress={run(() => exportService.print(html()))} />
          <ListRow icon="logo-whatsapp" label="Enviar pelo WhatsApp" hint="Compartilhar o relatório" onPress={run(() => openWhatsApp(null, summaryText()))} last />
        </View>
      </BottomSheet>
    </Screen>
  );
}
