import { getRepository } from 'typeorm';
import { Contract } from '../entity';

class ContractModel {
  getAll() {
    return getRepository(Contract).find({
      where: {
        investorId: null,
      },
    });
  }

  getAllWithInvestorId(investorId: number) {
    return getRepository(Contract).find({
      where: [{ investorId: investorId }, { investorId: null }],
    });
  }

  getById(id: number) {
    return getRepository(Contract).findOne({
      id,
    });
  }

  create(token) {
    return getRepository(Contract).save(token);
  }

  update(token) {
    return getRepository(Contract).insert(token);
  }

  delete(id) {
    return getRepository(Contract).delete({ id });
  }

  getTokensOfInvestor(investorId: number) {
    return getRepository(Contract).find({
      investorId,
    });
  }
}

export const contractModel = new ContractModel();
