import { PartnerProject } from '../../../db/entity';

export interface PartnerProjectBaseInfo {
  linkTitle: PartnerProject['linkTitle'];
  name: PartnerProject['name'];
  logo: PartnerProject['logo'];
  verificationIcon: PartnerProject['verificationIcon'];
  projectDescription: PartnerProject['projectDescription'];
  socialDescription: PartnerProject['socialDescription'];
  participants: number;
  createdAt: Date | null;
}
