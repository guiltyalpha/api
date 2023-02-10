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
      relations: ['partnerProjects'],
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

  getByTitleWithLoyaltyTasks(linkTitle: string) {
    return getRepository(LoyaltyProject).findOneOrFail({
      where: { linkTitle },
      relations: ['loyaltyTasks', 'partnerProjects'],
    });
  }

  getAllWithLoyaltyTasks() {
    return getRepository(LoyaltyProject).find({
      relations: ['loyaltyTasks', 'partnerProjects'],
    });
  }
}

export const loyaltyProjectModel = new LoyaltyProjectModel();
