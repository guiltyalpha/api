import { BaseCreatingQuestTaskDto } from './questTaskBody.dto';
import { IsString, IsUrl } from 'class-validator';
import { LoyaltyTaskType } from '../types/interfaces/loyalty';

export class RoleDiscordTaskDto extends BaseCreatingQuestTaskDto {
  @IsString()
  serverId: string;

  @IsString()
  roleId: string;
  @IsString()
  roleName: string;

  type: LoyaltyTaskType.RoleDiscord;
}

export class JoinDiscordTaskDto extends BaseCreatingQuestTaskDto {
  @IsString()
  serverId: string;

  @IsUrl()
  inviteLink: string;

  type: LoyaltyTaskType.JoinDiscord;
}
