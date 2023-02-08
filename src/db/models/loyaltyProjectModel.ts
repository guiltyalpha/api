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

  getById(id: number) {
    return getRepository(LoyaltyProject).findOne({
      id,
    });
  }

  getAll() {
    return getRepository(LoyaltyProject).find({
      relations: ['loyaltyTasks', 'partnerProjects'],
    });
  }

  create(loyaltyProject: LoyaltyProject) {
    return getRepository(LoyaltyProject).save(loyaltyProject);
  }

  update(loyaltyProject: LoyaltyProject) {
    return getRepository(LoyaltyProject).insert(loyaltyProject);
  }

  delete(id: number) {
    return getRepository(LoyaltyProject).delete({
      id,
    });
  }
}

export const loyaltyProjectModel = new LoyaltyProjectModel();
