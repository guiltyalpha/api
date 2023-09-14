import { In, getRepository } from 'typeorm';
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

  getAllWithStandards(standards: string[], investorId?: number | undefined) {
    return getRepository(Contract).find({
      where: { standard: In(standards), investorId: investorId ? investorId : null },
    });
  }

  getById(id: number) {
    return getRepository(Contract).findOne({
      id,
    });
  }

  updateAddressByContractId(contractId: number, address: string) {
    return getRepository(Contract).update({ id: contractId }, { address });
  }

  create(contract) {
    return getRepository(Contract).save(contract);
  }

  update(contract) {
    return getRepository(Contract).insert(contract);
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
