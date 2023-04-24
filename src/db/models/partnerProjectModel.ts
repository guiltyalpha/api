import { getRepository, In, Repository } from 'typeorm';
import { PartnerProject } from '../../db/entity';

export class PartnerProjectModel {
  private readonly questPartnerProject: Repository<PartnerProject>;
  constructor() {
    this.questPartnerProject = getRepository(PartnerProject);
  }

  getAll() {
    return this.questPartnerProject.find();
  }

  getById(id: number) {
    return this.questPartnerProject.findOne({
      id,
    });
  }

  getByIds(ids: number[]) {
    return this.questPartnerProject.find({
      where: {
        id: In(ids),
      },
    });
  }

  create(partnerProject: PartnerProject) {
    return this.questPartnerProject.save(partnerProject);
  }

  update(partnerProject: PartnerProject) {
    return this.questPartnerProject.save(partnerProject);
  }

  delete(id: number) {
    return this.questPartnerProject.delete({
      id,
    });
  }
}

export const partnerProjectModel = new PartnerProjectModel();
