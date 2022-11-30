import { IsInt, IsNotEmpty, validate, IsString, IsOptional } from 'class-validator';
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

  @Expose()
  @IsString()
  @IsNotEmpty()
  UPDATE_LOYALTY_PROGRESS_PERIOD!: string;

  @Expose()
  @IsString()
  @IsOptional()
  REMOVE_BOTOMETER_REQUEST_PERIOD!: string;

  @Expose()
  @IsInt()
  @IsNotEmpty()
  BOTOMETER_NOTIFIED_AMOUNT_REQUEST!: number;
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
