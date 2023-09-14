import { ambassadorModel } from '../../db/models/ambassador.model';
import { NotFoundError, NotFoundErrorKeys } from '../errors/NotFoundError';

export const findOneAmbassador = async (contact: string, method: string) => {
  const ambassador = await ambassadorModel.findByContactAndMethod(contact, method);
  if (!ambassador)
    throw new NotFoundError(NotFoundErrorKeys.NotFound, `Ambassador with contact ${contact} was not found`);
  return ambassador;
};

export const findAllAmbassadors = async (contact: string) => {
  return ambassadorModel.findAll(contact);
};
