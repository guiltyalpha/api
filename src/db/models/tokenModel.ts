import { getRepository } from 'typeorm';
import { Token } from '../../db/entity';

class TokenModel {
  getAll() {
    return getRepository(Token).find();
  }

  getById(id: number) {
    return getRepository(Token).findOne({
      id,
    });
  }

  create(token) {
    return getRepository(Token).save(token);
  }

  update(token) {
    return getRepository(Token).insert(token);
  }

  delete(id) {
    return getRepository(Token).delete({ id });
  }
}

export const tokenModel = new TokenModel();
