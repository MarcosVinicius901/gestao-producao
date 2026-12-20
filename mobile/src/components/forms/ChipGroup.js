import React from 'react';
import { View } from 'react-native';
import { AppText } from '../common/AppText';
import { Chip } from '../common/Chip';

/** Escolha única (value) ou múltipla (values + multiple). */
export function ChipGroup({ label, required, options, value, onChange, multiple }) {
  const isSelected = (option) => (multiple ? (value || []).includes(option) : value === option);
  const toggle = (option) => {
    if (!multiple) return onChange(option);
    const list = value || [];
    return onChange(list.includes(option) ? list.filter((o) => o !== option) : [...list, option]);
  };
  return (
    <View style={{ gap: 8 }}>
      {label ? (
        <AppText weight="bold">
          {label}
          {required ? <AppText weight="bold" color="#D62828">{' *'}</AppText> : null}
        </AppText>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((option) => (
          <Chip key={option} label={option} selected={isSelected(option)} onPress={() => toggle(option)} />
        ))}
      </View>
    </View>
  );
}
