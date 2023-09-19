import { ambassadorModel } from '../../db/models/ambassador.model';
import { NotFoundError, NotFoundErrorKeys } from '../errors/NotFoundError';

export const findOneAmbassador = async (contact: string, method: string) => {
  contact = extractTelegramLogin(contact) || contact;
  const ambassador = await ambassadorModel.findByContactAndMethod(contact, method);
  if (!ambassador)
    throw new NotFoundError(NotFoundErrorKeys.NotFound, `Ambassador with contact ${contact} was not found`);
  return ambassador;
};

const extractTelegramLogin = (input: string): string | null => {
  const regex = /(?:https:\/\/t\.me\/|@)?(\w+)/;
  const match = input.match(regex);

  if (match && match[1]) {
    return match[1];
  } else {
    return null;
  }
};

export const findAllAmbassadors = async (contact: string) => {
  return ambassadorModel.findAll(contact);
};
