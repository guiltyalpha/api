require('dotenv').config();

import 'reflect-metadata';

import { IsInt, IsNotEmpty, IsString, validate } from 'class-validator';
import { Expose, plainToClass } from 'class-transformer';

class ConfigDto {
  @Expose()
  @IsInt()
  @IsNotEmpty()
  APP_PORT!: number;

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
}

let config: ConfigDto;

export const getConfig = async () => {
  if (config) return config;

  config = plainToClass(ConfigDto, process.env, {
    enableImplicitConversion: true,
    excludeExtraneousValues: true,
  });

  const validationErrors = await validate(config, { validationError: { target: false, value: false } });

  if (validationErrors.length) {
    throw new Error(JSON.stringify(validationErrors));
  }

  return config;
};
