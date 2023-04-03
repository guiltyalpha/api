import { getRepository, In } from 'typeorm';
import { QuestPartnerProjectEntity } from '../../entity/v2/QuestPartnerProject.entity';
import { Repository } from 'typeorm';

export class QuestPartnerProjectModel {
  constructor(private readonly questPartnerProject: Repository<QuestPartnerProjectEntity>) {}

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

  create(partnerProject: QuestPartnerProjectEntity) {
    return this.questPartnerProject.save(partnerProject);
  }

  update(partnerProject: QuestPartnerProjectEntity) {
    return this.questPartnerProject.insert(partnerProject);
  }

  delete(id: number) {
    return this.questPartnerProject.delete({
      id,
    });
  }
}

export const questPartnerProjectModel = new QuestPartnerProjectModel(getRepository(QuestPartnerProjectEntity));
