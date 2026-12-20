import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { AppText, Card, Icon } from '../../components/common';
import { useTheme } from '../../contexts/ThemeContext';
import { FAQ } from '../../constants/strings';

export function FaqScreen() {
  const c = useTheme().colors;
  const [open, setOpen] = useState(0);
  return (
    <Screen title="Perguntas frequentes">
      {FAQ.map((item, index) => {
        const isOpen = open === index;
        return (
          <Card key={item.q} padded={false}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: isOpen }} onPress={() => setOpen(isOpen ? -1 : index)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, minHeight: 56 }}>
              <AppText weight="bold" style={{ flex: 1 }}>{item.q}</AppText>
              <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={20} />
            </Pressable>
            {isOpen ? <View style={{ paddingHorizontal: 14, paddingBottom: 14 }}><AppText color={c.textMuted}>{item.a}</AppText></View> : null}
          </Card>
        );
      })}
    </Screen>
  );
}
