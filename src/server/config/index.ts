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
  TWITTER_CONSUMER_API_KEY!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWITTER_CONSUMER_API_SECRET_KEY!: string;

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
