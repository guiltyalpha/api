import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export interface TwitterLoginDto {
  authorizationUrl: string;
}

export class TwitterOauthDto {
  @Expose()
  @IsString()
  code!: string;
}
