import { IsInt, IsNotEmpty, validate, IsString } from 'class-validator';
import { Expose, plainToClass } from 'class-transformer';

import { Constants, constants, MainConfigDto } from '../../shared/config';

class ConfigDto extends MainConfigDto {
  @Expose()
  @IsInt()
  @IsNotEmpty()
  APP_PORT!: number;

  @Expose()
  @IsString()
  @IsNotEmpty()
  APP_SECRET!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWITTER_CLIENT_ID!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWITTER_BASIC_AUTHORIZATION_TOKEN!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWITTER_CALLBACK_URL!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DISCORD_LOGIN_URL!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DISCORD_CLIENT_ID!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DISCORD_CLIENT_SECRET!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DISCORD_REDIRECT_URI!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DISCORD_SCOPE!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  APP_HOST!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  FORNTEND_DOMAIN!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  REFLINK_IV!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  REFLINK_ENCRYPTION_KEY!: string;
}

interface MergedConfig extends Constants, ConfigDto {}

let mergedConfig: MergedConfig;

export const getConfig = (): MergedConfig => {
  if (mergedConfig) return mergedConfig;

  const config = plainToClass(ConfigDto, process.env, {
    enableImplicitConversion: true,
    excludeExtraneousValues: true,
  });

  validate(config, { validationError: { target: false, value: false } }).then((validationErrors) => {
    if (validationErrors.length) {
      throw new Error(JSON.stringify(validationErrors));
    }
  });

  mergedConfig = Object.assign(config, constants);

  return mergedConfig;
};
