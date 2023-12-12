import { IsEmail } from 'class-validator';

export namespace InvitesToPartnerProjectTypes {
  export type status = 'pending' | 'accepted' | 'rejected' | 'leaved';

  export class InviteToPartnerProjectDTO {
    @IsEmail()
    email!: string;
  }
}
