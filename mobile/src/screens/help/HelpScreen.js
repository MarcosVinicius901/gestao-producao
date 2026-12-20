import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Button, Card, Icon, SearchBox } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { FAQ, HELP_GUIDES } from '../../constants/strings';
import { openWhatsApp } from '../../utils/linking';
import { APP } from '../../config/app';

export function HelpScreen({ navigation }) {
  const c = useTheme().colors;
  const [search, setSearch] = useState('');
  const term = search.trim().toLowerCase();
  const guides = HELP_GUIDES.filter((g) => !term || g.title.toLowerCase().includes(term));
  const faq = term ? FAQ.filter((f) => f.q.toLowerCase().includes(term) || f.a.toLowerCase().includes(term)) : [];

  return (
    <Screen title="Ajuda">
      <SearchBox value={search} onChange={setSearch} placeholder="Digite sua dúvida" />
      <AppText variant="heading">Aprenda passo a passo</AppText>
      {guides.map((g) => (
        <Card key={g.id} onPress={() => navigation.navigate('HelpGuide', { id: g.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="play-outline" size={20} color={c.primary} />
          </View>
          <AppText weight="bold" style={{ flex: 1 }}>{g.title}</AppText>
          <Icon name="chevron-forward" size={18} color={c.textMuted} />
        </Card>
      ))}
      {faq.map((f) => (
        <Card key={f.q} style={{ gap: 4 }}><AppText weight="bold">{f.q}</AppText><AppText color={c.textMuted}>{f.a}</AppText></Card>
      ))}
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Faq')} style={{ minHeight: 48, justifyContent: 'center' }}>
        <AppText weight="bold" color={c.primary}>Perguntas frequentes</AppText>
      </Pressable>
      <Card tone="soft" style={{ gap: 10 }}>
        <AppText variant="heading">Precisa de ajuda?</AppText>
        <AppText color={c.textMuted}>Fale com a gente.</AppText>
        <Button title="Chamar no WhatsApp" icon="logo-whatsapp" variant="success" onPress={() => openWhatsApp(APP.whatsappSupport, 'Olá! Preciso de ajuda com o app Gestão da Produção.')} />
      </Card>
    </Screen>
  );
}
