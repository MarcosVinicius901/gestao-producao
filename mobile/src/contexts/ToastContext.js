import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../components/common/AppText';
import { colors } from '../constants/colors';

const ToastContext = createContext({ show: () => {} });

export function ToastProvider({ children }) {
  const [message, setMessage] = useState(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef(null);
  const insets = useSafeAreaInsets();

  const show = useCallback(
    (text) => {
      setMessage(text);
      clearTimeout(timer.current);
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
      timer.current = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => setMessage(null));
      }, 2200);
    },
    [opacity],
  );

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {message ? (
        <Animated.View pointerEvents="none" style={[styles.wrap, { opacity, bottom: insets.bottom + 90 }]}>
          <View style={styles.toast}>
            <Ionicons name="checkmark-circle" size={20} color="#7CFFB2" />
            <AppText color={colors.white} weight="semibold" style={styles.text}>{message}</AppText>
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center', zIndex: 99 },
  toast: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#1C1C1C',
    paddingHorizontal: 18, paddingVertical: 12, borderRadius: 24,
  },
  text: { flexShrink: 1 },
});

export const useToast = () => useContext(ToastContext);
