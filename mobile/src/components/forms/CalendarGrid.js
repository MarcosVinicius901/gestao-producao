import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from '../common/AppText';
import { Icon } from '../common/Icon';
import { useTheme } from '../../contexts/ThemeContext';
import { MONTHS, startOfDay } from '../../utils/format';

const WEEK = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

/**
 * Calendário simples. Modo único: selected. Modo intervalo: from/to.
 * onSelect recebe o início do dia escolhido (ms).
 */
export function CalendarGrid({ selected, from, to, onSelect, maxDate }) {
  const c = useTheme().colors;
  const base = new Date(selected ?? from ?? Date.now());
  const [cursor, setCursor] = useState({ year: base.getFullYear(), month: base.getMonth() });

  const firstWeekday = new Date(cursor.year, cursor.month, 1).getDay();
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const move = (delta) => {
    const d = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
  };

  const isEdge = (ms) => ms === (selected !== undefined ? startOfDay(selected) : -1) || ms === (from ? startOfDay(from) : -2) || ms === (to ? startOfDay(to) : -3);
  const inRange = (ms) => from && to && ms > startOfDay(from) && ms < startOfDay(to);

  return (
    <View style={{ backgroundColor: c.surface, borderRadius: 14, padding: 12, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Mês anterior" onPress={() => move(-1)} hitSlop={10}>
          <Icon name="chevron-back" size={24} />
        </Pressable>
        <AppText weight="bold" style={{ textTransform: 'capitalize' }}>{`${MONTHS[cursor.month]} de ${cursor.year}`}</AppText>
        <Pressable accessibilityRole="button" accessibilityLabel="Próximo mês" onPress={() => move(1)} hitSlop={10}>
          <Icon name="chevron-forward" size={24} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {WEEK.map((w, i) => (
          <View key={i} style={{ width: `${100 / 7}%`, alignItems: 'center' }}>
            <AppText variant="small" weight="bold" color={c.textMuted}>{w}</AppText>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((day, i) => {
          if (!day) return <View key={`e${i}`} style={{ width: `${100 / 7}%`, height: 42 }} />;
          const ms = new Date(cursor.year, cursor.month, day).getTime();
          const disabled = maxDate !== undefined && ms > startOfDay(maxDate);
          const edge = isEdge(ms);
          const middle = inRange(ms);
          return (
            <Pressable
              key={day}
              accessibilityRole="button"
              accessibilityLabel={`${day} de ${MONTHS[cursor.month]}`}
              disabled={disabled}
              onPress={() => onSelect(ms)}
              style={{ width: `${100 / 7}%`, height: 42, alignItems: 'center', justifyContent: 'center' }}
            >
              <View
                style={{
                  width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: edge ? c.primaryDark : middle ? c.primaryLight : 'transparent',
                }}
              >
                <AppText weight={edge ? 'bold' : 'regular'} color={edge ? c.white : disabled ? '#BBB' : c.text}>{String(day)}</AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
