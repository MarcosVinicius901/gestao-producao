import React from 'react';
import { View } from 'react-native';

export function ProgressBar({ value = 0, color = '#00924A', height = 5 }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View style={{ height, borderRadius: height, backgroundColor: '#E3E3E3', overflow: 'hidden' }}>
      <View style={{ width: `${pct}%`, height, backgroundColor: color, borderRadius: height }} />
    </View>
  );
}
