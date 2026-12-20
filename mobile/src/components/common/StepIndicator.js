import React from 'react';
import { View } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { useTheme } from '../../contexts/ThemeContext';

export function StepIndicator({ total, current, title }) {
  const c = useTheme().colors;
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {Array.from({ length: total }, (_, i) => {
          const n = i + 1;
          const done = n < current;
          const active = n === current;
          return (
            <React.Fragment key={n}>
              {i > 0 ? <View style={{ width: 28, height: 3, backgroundColor: done || active ? c.primaryDark : '#C5CBD3' }} /> : null}
              <View
                style={{
                  width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: done || active ? c.primaryDark : '#C5CBD3',
                }}
              >
                {done ? <Icon name="checkmark" size={18} color={c.white} /> : <AppText weight="bold" color={active ? c.white : '#4A5560'}>{n}</AppText>}
              </View>
            </React.Fragment>
          );
        })}
      </View>
      <AppText variant="small" weight="bold" color={c.primary}>
        {`Passo ${current} de ${total}${title ? `: ${title}` : ''}`}
      </AppText>
    </View>
  );
}
