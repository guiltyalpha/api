import { BaseRepositoryService } from './BaseRepository';
import { InvitesToPartnerProject } from '../entity/InvitesToPartnerProject';

export class InvitesToPartnerProjectModel extends BaseRepositoryService<InvitesToPartnerProject> {
  constructor() {
    super(InvitesToPartnerProject);
  }
}

export const invitesToPartnerProjectModel = new InvitesToPartnerProjectModel();
