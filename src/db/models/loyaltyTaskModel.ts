import { getRepository } from 'typeorm';

import { LoyaltyTask } from '../../db/entity';
import { NotFoundError, NotFoundErrorKeys } from '../../server/errors/NotFoundError';

export class LoyaltyTaskModel {
  getByLoyaltyTaskId(loyaltyTaskId: number): Promise<LoyaltyTask | undefined> {
    return getRepository(LoyaltyTask).findOne({
      where: { id: loyaltyTaskId },
      relations: ['loyaltyProject'],
    });
  }

  async create(loyaltyTask: LoyaltyTask) {
    return getRepository(LoyaltyTask).save(loyaltyTask);
  }

  async getAll() {
    return getRepository(LoyaltyTask).find({});
  }

  async getById(id: number) {
    return getRepository(LoyaltyTask).findOne(id);
  }

  async update(loyaltyTask: LoyaltyTask) {
    return getRepository(LoyaltyTask).save(loyaltyTask);
  }

  async delete(id: LoyaltyTask['id']) {
    return getRepository(LoyaltyTask).delete({ id });
  }

  async getCount(loyaltyProjectId: number) {
    return getRepository(LoyaltyTask).count({ where: { loyaltyProjectId } });
  }

  async getByLoyaltyProjectId(loyaltyProjectId: number) {
    return getRepository(LoyaltyTask).find({
      where: { loyaltyProjectId },
      relations: ['loyaltyProject'],
    });
  }
  async getByLoyaltyLinkTitle(linkTitle: string) {
    return getRepository(LoyaltyTask).find({
      where: {
        loyaltyProject: {
          linkTitle,
        },
      },
      relations: ['loyaltyProject'],
    });
  }

  async updateBody(id: number, data: any) {
    const repository = getRepository(LoyaltyTask);
    const task = await repository.findOne({ id });
    if (!task) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Task with id ${id} was not found`);
    const body = {
      ...task.body,
      ...data,
    };
    return repository.update(id, {
      body,
    });
  }
}

export const loyaltyTaskModel = new LoyaltyTaskModel();
