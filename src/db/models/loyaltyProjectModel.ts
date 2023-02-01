import { getRepository } from 'typeorm';
import { LoyaltyProject } from '../../db/entity';

class LoyaltyProjectModel {
  getActive() {
    return getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .where('loyaltyProject.endAt <= now()')
      .andWhere('loyaltyProject.tokensAmount > 0')
      .andWhere('loyaltyProject.complited = :complited', { complited: false })
      .leftJoinAndSelect('loyaltyProject.loyaltyProjectProgresses', 'lpp')
      .getMany();
  }

  update(loyaltyProject: LoyaltyProject) {
    return getRepository(LoyaltyProject).save(loyaltyProject);
  }
}

export const loyaltyProjectModel = new LoyaltyProjectModel();
