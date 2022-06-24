import * as dotenv from 'dotenv';
import 'reflect-metadata';

import { IsInt, IsNotEmpty, IsString, validate } from 'class-validator';
import { Expose, plainToClass } from 'class-transformer';

dotenv.config();

export class MainConfigDto {
  @Expose()
  @IsString()
  @IsNotEmpty()
  DB_HOST!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DB_NAME!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DB_PASSWORD!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DB_USER!: string;

  @Expose()
  @IsInt()
  @IsNotEmpty()
  DB_PORT!: number;

  @Expose()
  @IsString()
  @IsNotEmpty()
  S3_BUCKET!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  IV!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ENCRYPTION_KEY!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ETH_NODE!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  BSC_NODE!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  RINKEBY_NODE!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  BSC_TEST_NODE!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  FUJI_NODE!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  AVALANCHE_NODE!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  PRIVATE_KEY_FOR_SIGN!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  REACT_APP_ENVIRONMENT!: 'dev' | 'prod';

  @Expose()
  @IsString()
  @IsNotEmpty()
  REACT_APP_RECAPTCHA!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  RECAPTCHA_BASE_URL!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  RECAPTCHA_SECRET!: string;
}

export interface Constants {
  algorithm: string;
  maxImageSize: number;
}

export const constants: Constants = {
  algorithm: 'aes-256-ctr',
  maxImageSize: Math.floor(20 * 1024 * 1024),
};

interface MergedConfig extends Constants, MainConfigDto {}

let mergedConfig: MergedConfig;

export const getConfig = (): MergedConfig => {
  if (mergedConfig) return mergedConfig;

  const config = plainToClass(MainConfigDto, process.env, {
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
