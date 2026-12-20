/** Pequeno "avisador": quem grava dados avisa, e a tela/sincronização reagem. */
const listeners = new Set();

export const onDataChanged = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const emitDataChanged = () => {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // um ouvinte com erro não pode derrubar os outros
    }
  });
};
