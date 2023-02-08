import { MediaDto } from '../MediaDto';

export class CreateUpdatePartnerProjectDto {
  name!: string;
  logo?: string | null;
  verificationIcon!: boolean;
  media?: MediaDto | null;
}
