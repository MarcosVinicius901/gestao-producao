import { Linking, Platform } from 'react-native';
import { onlyDigits } from './format';

const withCountry = (phone) => {
  const d = onlyDigits(phone);
  return d.length <= 11 ? `55${d}` : d;
};

export const openWhatsApp = async (phone, text = '') => {
  const encoded = encodeURIComponent(text);
  const number = phone ? withCountry(phone) : '';
  const appUrl = `whatsapp://send?${number ? `phone=${number}&` : ''}text=${encoded}`;
  const webUrl = number ? `https://wa.me/${number}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  try {
    const canOpen = await Linking.canOpenURL(appUrl);
    await Linking.openURL(canOpen ? appUrl : webUrl);
    return true;
  } catch {
    try {
      await Linking.openURL(webUrl);
      return true;
    } catch {
      return false;
    }
  }
};

export const callPhone = async (phone) => {
  const d = onlyDigits(phone);
  if (!d) return false;
  try {
    await Linking.openURL(`${Platform.OS === 'ios' ? 'telprompt' : 'tel'}:${d}`);
    return true;
  } catch {
    return false;
  }
};
