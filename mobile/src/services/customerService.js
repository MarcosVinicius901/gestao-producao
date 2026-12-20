import { customerRepository } from '../repositories/customerRepository';
import { phoneMask } from '../utils/format';

const clean = ({ name, phone, place, note }) => ({
  name: name.trim(),
  phone: phone ? phoneMask(phone) : null,
  place: place?.trim() || null,
  note: note?.trim() || null,
});

export const customerService = {
  list: (search) => customerRepository.listWithDebt({ search }),
  summary: (id) => customerRepository.getSummary(id),
  create: (data) => customerRepository.insert(clean(data)),
  update: (id, data) => customerRepository.update(id, clean(data)),
  remove: (id) => customerRepository.remove(id),
};
