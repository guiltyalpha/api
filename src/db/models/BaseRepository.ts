import { Repository, EntityTarget, getRepository, DeepPartial, ObjectLiteral } from 'typeorm';

export class BaseRepositoryService<Entity extends ObjectLiteral> {
  private readonly repository: Repository<Entity>;

  constructor(entity: EntityTarget<Entity>) {
    this.repository = getRepository(entity);
  }

  async create(data: DeepPartial<Entity>) {
    const entity = this.repository.create(data);
    return await this.repository.save(entity as any);
  }

  async findOneById(id: number): Promise<Entity | undefined> {
    return await this.repository.findOne(id);
  }

  async findAll(): Promise<Entity[]> {
    return await this.repository.find();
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
}
