import { CreateAmbassadorDto } from '../../db/types/interfaces/ambassador.types';
import { ambassadorModel } from '../../db/models/ambassador.model';
import { BadRequestError, BadRequestErrorKeys, ConflictError, ConflictErrorKeys } from '../../server/errors';
import { NotFoundError, NotFoundErrorKeys } from '../../server/errors/NotFoundError';

export const createAmbassador = async (data: CreateAmbassadorDto) => {
  const computedLogin = (() => {
    if (data.method === 'telegram') {
      const extractedLogin = extractTelegramLogin(data.contact);
      if (!extractedLogin)
        throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'Telegram login is not valid');
      return extractedLogin;
    }
    return data.contact;
  })();

  const isContactExist = await ambassadorModel.findByContactAndMethod(computedLogin, data.method);
  if (isContactExist)
    throw new ConflictError(
      ConflictErrorKeys.AccountAlreadyExists,
      `Ambassador with contact ${computedLogin} already exist`,
    );
  return ambassadorModel.create({
    method: data.method,
    contact: computedLogin,
  });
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
