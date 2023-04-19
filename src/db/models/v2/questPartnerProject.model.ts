import { getRepository, In } from 'typeorm';
import { Repository } from 'typeorm';
import { PartnerProject } from '../../entity';

export class QuestPartnerProjectModel {
  constructor(private readonly questPartnerProject: Repository<PartnerProject>) {}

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
    return this.questPartnerProject.insert(partnerProject);
  }

  delete(id: number) {
    return this.questPartnerProject.delete({
      id,
    });
  }
}

export const questPartnerProjectModel = new QuestPartnerProjectModel(getRepository(PartnerProject));
