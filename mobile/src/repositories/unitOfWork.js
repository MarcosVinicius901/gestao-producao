import { transaction } from '../database/connection';
import { emitDataChanged } from '../sync/events';

/** Executa várias gravações juntas e avisa o app que os dados mudaram. */
export const unitOfWork = async (work) => {
  const result = await transaction(work);
  emitDataChanged();
  return result;
};
