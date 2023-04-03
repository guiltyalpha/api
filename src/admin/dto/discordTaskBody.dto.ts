import { BaseCreatingQuestTaskDto } from './questTaskBody.dto';
import { IsString, IsUrl } from 'class-validator';
import { QuestTaskType } from '../types/interfaces/v2/quest.types';

export class RoleDiscordTaskDto extends BaseCreatingQuestTaskDto {
  @IsString()
  serverId: string;

  @IsString()
  roleId: string;
  @IsString()
  roleName: string;

  type: QuestTaskType.RoleDiscord;
}

export class JoinDiscordTaskDto extends BaseCreatingQuestTaskDto {
  @IsString()
  serverId: string;

  @IsUrl()
  inviteLink: string;

  type: QuestTaskType.JoinDiscord;
}
