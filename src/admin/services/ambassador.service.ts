import { CreateAmbassadorDto } from '../../db/types/interfaces/ambassador.types';
import { ambassadorModel } from '../../db/models/ambassador.model';
import { ConflictError, ConflictErrorKeys } from '../../server/errors';
import { NotFoundError, NotFoundErrorKeys } from '../../server/errors/NotFoundError';

export const createAmbassador = async (data: CreateAmbassadorDto) => {
  const isContactExist = await ambassadorModel.findByContact(data.contact);
  if (isContactExist)
    throw new ConflictError(
      ConflictErrorKeys.AccountAlreadyExists,
      `Ambassador with contact ${data.contact} already exist`,
    );
  return ambassadorModel.create(data);
};

export const updateAmbassador = async (id: number, data: CreateAmbassadorDto) => {
  const isIdExist = await ambassadorModel.findById(id);
  if (!isIdExist) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Ambassador with id ${id} was not found`);
  return ambassadorModel.update(id, data);
};

export const deleteAmbassador = async (id: number) => {
  const isIdExist = await ambassadorModel.findById(id);
  if (!isIdExist) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Ambassador with id ${id} was not found`);
  return ambassadorModel.delete(id);
};

export const findOneAmbassador = async (contact: string, method: string) => {
  return ambassadorModel.findByContactAndMethod(contact, method);
};
