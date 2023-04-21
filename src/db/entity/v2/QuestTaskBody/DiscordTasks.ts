import { IsString, IsNotEmpty, IsUrl } from 'class-validator';

export class RoleDiscordTask {
  @IsString()
  serverId: string;

  @IsString()
  roleId: string;

  @IsString()
  @IsNotEmpty()
  roleName: string;
}

export class JoinDiscordTask {
  @IsString()
  serverId: string;

  @IsUrl()
  inviteLink: string;
}
