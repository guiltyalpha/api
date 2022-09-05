import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export interface TwitterLoginDto {
  authorizationUrl: string;
  oauthRequestToken: string;
  oauthRequestTokenSecret: string;
}

export class TwitterOauthDto {
  @Expose()
  @IsString()
  oauthVerifier!: string;

  @Expose()
  @IsString()
  oauthRequestToken!: string;

  @Expose()
  @IsString()
  oauthRequestTokenSecret!: string;
}
