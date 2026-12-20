import React from 'react';
import { Text } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { fontFamily, fontSizes } from '../../constants/typography';

const VARIANTS = {
  hero: { size: fontSizes.hero, weight: 'bold' },
  title: { size: fontSizes.title, weight: 'bold' },
  heading: { size: fontSizes.heading, weight: 'bold' },
  money: { size: fontSizes.money, weight: 'bold' },
  body: { size: fontSizes.body, weight: 'regular' },
  label: { size: fontSizes.label, weight: 'bold' },
  small: { size: fontSizes.small, weight: 'regular' },
  caption: { size: fontSizes.caption, weight: 'regular' },
};

export function AppText({ variant = 'body', weight, color, align, style, children, ...rest }) {
  const theme = useTheme();
  const base = VARIANTS[variant] || VARIANTS.body;
  const size = Math.round(base.size * theme.fontScale);
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: fontFamily[weight || base.weight],
          fontSize: size,
          lineHeight: Math.round(size * 1.35),
          color: color || theme.colors.text,
          textAlign: align,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
