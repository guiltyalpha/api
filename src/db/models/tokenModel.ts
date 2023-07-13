import { getRepository } from 'typeorm';
import { Token } from '../../db/entity';

class TokenModel {
  getAll() {
    return getRepository(Token).find({
      where: {
        investorId: null,
      },
    });
  }

  getAllWithInvestorId(investorId: number) {
    return getRepository(Token).find({
      where: [{ investorId: investorId }, { investorId: null }],
    });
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

  getTokensOfInvestor(investorId: number) {
    return getRepository(Token).find({
      investorId,
    });
  }
}

export const tokenModel = new TokenModel();
