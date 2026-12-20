import { useCallback } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

/**
 * Para telas com vários passos: "voltar" volta um passo antes de sair da tela.
 * Retorna a função de voltar para usar também no botão do cabeçalho.
 */
export const useStepBack = (step, setStep, firstStep = 1) => {
  const navigation = useNavigation();

  const goBack = useCallback(() => {
    if (step > firstStep) setStep(step - 1);
    else navigation.goBack();
  }, [step, setStep, firstStep, navigation]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        if (step > firstStep) {
          setStep(step - 1);
          return true;
        }
        return false;
      });
      return () => subscription.remove();
    }, [step, setStep, firstStep]),
  );

  return goBack;
};
