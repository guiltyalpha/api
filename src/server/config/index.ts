import { IsInt, IsNotEmpty, validate, IsString, IsOptional, IsNumber } from 'class-validator';
import { Expose, plainToClass } from 'class-transformer';

import { MainConfigDto } from '../../shared/config';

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
  FRONTEND_DOMAIN!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  REFLINK_IV!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  REFLINK_ENCRYPTION_KEY!: string;

  @Expose()
  @IsNumber()
  @IsOptional()
  NEW_USER_DAYES_RANGE!: number;

  @Expose()
  @IsString()
  @IsOptional()
  TWILIO_TEST_NUMBERS!: string;
}

export const getConfig = (): ConfigDto => {
  const config = plainToClass(ConfigDto, process.env, {
    enableImplicitConversion: true,
    excludeExtraneousValues: true,
  });

  validate(config, { validationError: { target: false, value: false } }).then((validationErrors) => {
    if (validationErrors.length) {
      throw new Error(JSON.stringify(validationErrors));
    }
  });

  return config;
};
