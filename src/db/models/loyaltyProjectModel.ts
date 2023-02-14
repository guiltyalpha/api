import { getRepository } from 'typeorm';
import { LoyaltyProject } from '../../db/entity';

class LoyaltyProjectModel {
  getActive() {
    return getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .where('loyaltyProject.endAt <= now()')
      .andWhere('loyaltyProject.alTokensAmountReward > 0')
      .andWhere('loyaltyProject.complited = :complited', { complited: false })
      .leftJoinAndSelect('loyaltyProject.loyaltyProjectProgresses', 'lpp')
      .getMany();
  }

  getById(id: number) {
    return getRepository(LoyaltyProject)
      .createQueryBuilder('loyaltyProject')
      .leftJoinAndSelect('loyaltyProject.loyaltyTasks', 'loyaltyTasks')
      .leftJoinAndSelect('loyaltyProject.partnerProjects', 'partnerProjects')
      .leftJoinAndSelect('loyaltyProject.rewards', 'rewards')
      .leftJoinAndSelect('rewards.tokenAmountRewards', 'tokenAmountRewards')
      .where(`loyaltyProject.id = ${id}`)
      .getOne();
  }

  getAll() {
    return getRepository(LoyaltyProject).find({
      relations: ['partnerProjects', 'rewards'],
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
