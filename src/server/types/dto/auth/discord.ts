import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class DiscordOauthDto {
  @Expose()
  @IsString()
  code!: string;
}
