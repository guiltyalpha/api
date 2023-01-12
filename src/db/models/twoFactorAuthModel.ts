import { getRepository } from 'typeorm';

import { TwoFactorAuth } from '../entity';

interface SaveTwoFactorAuthDto {
  investorId: number;
  code: number;
  phoneNumber: string;
}

class TwoFactorAuthModel {
  findByCode(code: number) {
    return getRepository(TwoFactorAuth).findOne({
      where: {
        code,
      },
    });
  }
  findByInvestorId(investorId: number) {
    return getRepository(TwoFactorAuth).findOne({
      where: {
        investorId,
      },
    });
  }
  findByInvestorAndCode(investorId: number, code: number) {
    return getRepository(TwoFactorAuth).findOne({
      where: {
        investorId,
        code,
      },
    });
  }
  save(data: SaveTwoFactorAuthDto) {
    const record = getRepository(TwoFactorAuth).create({
      ...data,
      generatedAt: new Date(),
    });
    return getRepository(TwoFactorAuth).save(record);
  }

  async saveCode(investorId: number, code: number) {
    const record = await this.findByInvestorId(investorId);
    if (!record) throw new Error('record by investorId not found');

    record.code = code;
    record.generatedAt = new Date();

    return getRepository(TwoFactorAuth).save(record);
  }

  async confirm(investorId: number) {
    const record = await this.findByInvestorId(investorId);
    if (!record) throw new Error('record by investorId not found');

    record.confirmed = true;
    record.code = null;
    return getRepository(TwoFactorAuth).save(record);
  }

  async confirmLogin(investorId: number) {
    const record = await this.findByInvestorId(investorId);
    if (!record) throw new Error('record by investorId not found');

    record.code = null;
    return getRepository(TwoFactorAuth).save(record);
  }
}

export const twoFactorAuthModel = new TwoFactorAuthModel();
