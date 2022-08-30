import { IsInt, IsNotEmpty, IsString, validate } from 'class-validator';
import { Expose, plainToClass } from 'class-transformer';

import { Constants, constants, MainConfigDto } from '../../shared/config';

class ConfigDto extends MainConfigDto {
  @Expose()
  @IsString()
  @IsNotEmpty()
  ANALYTICS_NODE_ENV!: string;

  @Expose()
  @IsInt()
  @IsNotEmpty()
  ANALYTICS_APP_PORT!: number;

  @Expose()
  @IsString()
  @IsNotEmpty()
  S3_ANALYTICS_BUCKET!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ANALYTICS_ALLOWED_ORIGINS!: string;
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
