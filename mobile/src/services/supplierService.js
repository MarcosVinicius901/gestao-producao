import { supplierRepository } from '../repositories/supplierRepository';
import { phoneMask } from '../utils/format';

const clean = ({ name, phone, sells, place, note }) => ({
  name: name.trim(),
  phone: phone ? phoneMask(phone) : null,
  sells: sells?.trim() || null,
  place: place?.trim() || null,
  note: note?.trim() || null,
});

export const supplierService = {
  list: (search) => supplierRepository.search(search),
  summary: (id) => supplierRepository.getSummary(id),
  create: (data) => supplierRepository.insert(clean(data)),
  update: (id, data) => supplierRepository.update(id, clean(data)),
  remove: (id) => supplierRepository.remove(id),
};
