import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class TwitterOauthDto {
  @Expose()
  @IsString()
  code!: string;
}
