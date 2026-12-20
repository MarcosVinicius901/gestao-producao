import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { AppText } from '../common/AppText';
import { Icon } from '../common/Icon';
import { useTheme } from '../../contexts/ThemeContext';
import { fontFamily } from '../../constants/typography';
import { dimensions } from '../../constants/dimensions';

export function TextField({
  label, required, value, onChangeText, placeholder, error, hint, secure, multiline, right, style, inputRef, ...rest
}) {
  const theme = useTheme();
  const c = theme.colors;
  const [hidden, setHidden] = useState(Boolean(secure));
  const size = Math.round(16 * theme.fontScale);
  return (
    <View style={[{ gap: 6 }, style]}>
      {label ? (
        <AppText weight="bold">
          {label}
          {required ? <AppText weight="bold" color={c.red}>{' *'}</AppText> : null}
        </AppText>
      ) : null}
      <View
        style={{
          flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderRadius: 10,
          borderWidth: error ? 2 : theme.borderWidth, borderColor: error ? c.red : c.border,
          minHeight: multiline ? 90 : dimensions.inputHeight, paddingHorizontal: 12,
        }}
      >
        <TextInput
          ref={inputRef}
          accessibilityLabel={label || placeholder}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#8A8A8A"
          secureTextEntry={hidden}
          multiline={multiline}
          autoCapitalize={secure ? 'none' : rest.autoCapitalize}
          style={{
            flex: 1, fontFamily: fontFamily.regular, fontSize: size, color: c.text,
            paddingVertical: multiline ? 10 : 8, textAlignVertical: multiline ? 'top' : 'center',
          }}
          {...rest}
        />
        {secure ? (
          <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'Mostrar senha' : 'Esconder senha'} onPress={() => setHidden((h) => !h)} hitSlop={10}>
            <Icon name={hidden ? 'eye-outline' : 'eye-off-outline'} size={22} color={c.text} />
          </Pressable>
        ) : null}
        {right}
      </View>
      {error ? <AppText variant="small" color={c.red} weight="semibold">{error}</AppText> : null}
      {!error && hint ? <AppText variant="small" color={c.textMuted}>{hint}</AppText> : null}
    </View>
  );
}
