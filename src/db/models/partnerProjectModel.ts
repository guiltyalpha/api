import { getRepository, In } from 'typeorm';
import { PartnerProject } from '../../db/entity';

class PartnerProjectModel {
  getAll() {
    return getRepository(PartnerProject).find();
  }

  getById(id: number) {
    return getRepository(PartnerProject).findOne({
      id,
    });
  }

  getByIds(ids: number[]) {
    return getRepository(PartnerProject).find({
      where: {
        id: In(ids),
      },
    });
  }

  create(partnerProject: PartnerProject) {
    return getRepository(PartnerProject).save(partnerProject);
  }

  update(partnerProject: PartnerProject) {
    return getRepository(PartnerProject).insert(partnerProject);
  }

  delete(id: number) {
    return getRepository(PartnerProject).delete({
      id,
    });
  }
}

export const partnerProjectModel = new PartnerProjectModel();
