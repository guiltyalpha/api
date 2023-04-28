import { IsNotEmpty, IsString, validate } from 'class-validator';
import { Expose, plainToClass } from 'class-transformer';

class ConfigDto {
  @Expose()
  @IsString()
  @IsNotEmpty()
  ANALYTICS_NODE_ENV!: string;

  @Expose()
  @IsString()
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
  @IsString()
  @IsNotEmpty()
  DB_PORT!: number;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ANALYTICS_SECRET!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ANALYTICS_SALT!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ANALYTICS_PASSWORD!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ANALYTICS_LOGIN!: string;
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
