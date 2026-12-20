import React, { useState } from 'react';
import { Alert, Image, Pressable, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { AppText } from '../common/AppText';
import { Icon } from '../common/Icon';
import { BottomSheet } from '../common/BottomSheet';
import { Button } from '../common/Button';
import { useTheme } from '../../contexts/ThemeContext';

/** Reduz a foto para ficar leve (cabe no banco do celular e na sincronização). */
const shrink = async (uri) => {
  const result = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 480 } }], {
    compress: 0.6,
    format: ImageManipulator.SaveFormat.JPEG,
    base64: true,
  });
  return `data:image/jpeg;base64,${result.base64}`;
};

/**
 * variant: 'avatar' (círculo com câmera) | 'bar' (linha "Adicionar foto") | 'cover' (foto grande + Trocar foto)
 */
export function PhotoPicker({ value, onChange, variant = 'avatar', label = 'Foto (opcional)', sheetTitle = 'Foto' }) {
  const c = useTheme().colors;
  const [open, setOpen] = useState(false);

  const pick = async (source) => {
    setOpen(false);
    try {
      const permission =
        source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão necessária', 'Libere o acesso nas configurações do celular para usar a foto.');
        return;
      }
      const options = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 };
      const result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled || !result.assets?.length) return;
      onChange(await shrink(result.assets[0].uri));
    } catch {
      Alert.alert('Não deu certo', 'Não foi possível pegar a foto. Tente de novo.');
    }
  };

  const trigger = () => setOpen(true);

  let content;
  if (variant === 'bar') {
    content = (
      <Pressable
        accessibilityRole="button"
        onPress={trigger}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: c.surface, borderRadius: 12, padding: 10, borderWidth: 1, borderColor: c.border }}
      >
        {value ? (
          <Image source={{ uri: value }} style={{ width: 44, height: 44, borderRadius: 10 }} />
        ) : (
          <View style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: '#E1E1E1', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="camera-outline" size={22} />
          </View>
        )}
        <AppText weight="bold" style={{ flex: 1 }}>{value ? 'Trocar foto do produto' : 'Adicionar foto do produto (opcional)'}</AppText>
      </Pressable>
    );
  } else if (variant === 'cover') {
    content = (
      <View style={{ alignItems: 'center', gap: 8 }}>
        <View style={{ width: 120, height: 120, borderRadius: 16, backgroundColor: c.primaryLight, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
          {value ? <Image source={{ uri: value }} style={{ width: 120, height: 120 }} /> : <Icon name="image-outline" size={44} color={c.primary} />}
        </View>
        <Pressable accessibilityRole="button" onPress={trigger} style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <Icon name="camera-outline" size={20} color={c.primary} />
          <AppText weight="bold" color={c.primary}>Trocar foto</AppText>
        </Pressable>
      </View>
    );
  } else {
    content = (
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Escolher foto do perfil"
          onPress={trigger}
          style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: '#B8B8B8', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
        >
          {value ? <Image source={{ uri: value }} style={{ width: 84, height: 84 }} /> : <Icon name="camera-outline" size={32} />}
        </Pressable>
        <AppText variant="small" color={c.textMuted}>{label}</AppText>
      </View>
    );
  }

  return (
    <>
      {content}
      <BottomSheet visible={open} title={sheetTitle} onClose={() => setOpen(false)}>
        <Button title="Tirar uma foto agora" icon="camera-outline" variant="secondary" onPress={() => pick('camera')} />
        <Button title="Escolher da galeria" icon="images-outline" variant="secondary" onPress={() => pick('library')} />
        {value ? (
          <Button
            title="Remover foto"
            icon="trash-outline"
            variant="danger"
            onPress={() => {
              onChange(null);
              setOpen(false);
            }}
          />
        ) : null}
      </BottomSheet>
    </>
  );
}
