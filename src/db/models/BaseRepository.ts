import { Repository, EntityTarget, getRepository, DeepPartial, ObjectLiteral } from 'typeorm';
import { FindConditions } from 'typeorm/find-options/FindConditions';

interface IPaginatable<T> {
  page: number;
  pageSize: number;
  where?: FindConditions<T>[] | FindConditions<T> | ObjectLiteral | string;
}

interface IFindAll<T> {
  where?: FindConditions<T>[] | FindConditions<T> | ObjectLiteral | string;
}

export class BaseRepositoryService<Entity extends ObjectLiteral> {
  constructor(private readonly entity: EntityTarget<Entity>) {}

  get repository(): Repository<Entity> {
    return getRepository(this.entity);
  }

  async create(data: DeepPartial<Entity>) {
    const entity = this.repository.create(data);
    return await this.repository.save(entity as any);
  }

  async findOneById(id: number): Promise<Entity | undefined> {
    return await this.repository.findOne(id);
  }

  async findAll({ where }: IFindAll<Entity>): Promise<Entity[]> {
    return await this.repository.find({
      where,
    });
  }

  async update(id: number, data: DeepPartial<Entity>): Promise<Entity | undefined> {
    const entityToUpdate = await this.findOneById(id);

    if (!entityToUpdate) {
      return undefined;
    }

    Object.assign(entityToUpdate, data);
    await this.repository.save(entityToUpdate as any);

    return entityToUpdate;
  }

  async delete(id: number): Promise<boolean> {
    const entityToDelete = await this.findOneById(id);

    if (!entityToDelete) {
      return false;
    }

    await this.repository.remove(entityToDelete);

    return true;
  }

  async paginatable({ page, pageSize, where }: IPaginatable<Entity>): Promise<{ items: Entity[]; total: number }> {
    const [items, total] = await this.repository.findAndCount({
      skip: (page - 1) * pageSize,
      take: pageSize,
      where,
    });

    return { items, total };
  }
}
