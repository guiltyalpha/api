require('dotenv').config();

import 'reflect-metadata';

import { IsInt, IsNotEmpty, IsString, validate } from 'class-validator';
import { Expose, plainToClass } from 'class-transformer';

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
  @IsInt()
  @IsNotEmpty()
  IV_LENGTH!: number;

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
  WALLET_PRIVATE_KEY!: string;
}
export interface Constants {
  algorithm: string;
  maxImageSize: number;
  ethNode: string;
  bscNode: string;
}

export const constants: Constants = {
  algorithm: 'aes-256-ctr',
  maxImageSize: Math.floor(20 * 1024 * 1024),
  ethNode: 'https://mainnet.infura.io/v3/159686df721f4304a7f9ed765c598f6b',
  bscNode: 'https://bsc-dataseed.binance.org/',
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
