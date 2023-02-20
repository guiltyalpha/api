import { IsInt, IsNotEmpty, IsOptional, IsString, validate } from 'class-validator';
import { Expose, plainToClass } from 'class-transformer';
import { MainConfigDto } from '../../shared/config';

class ConfigDto extends MainConfigDto {
  @Expose()
  @IsString()
  @IsNotEmpty()
  ADMIN_NODE_ENV!: 'DEV' | 'PROD';

  @Expose()
  @IsInt()
  @IsNotEmpty()
  ADMIN_PORT!: number;

  @Expose()
  @IsString()
  @IsNotEmpty()
  PRIVATE_KEY_FOR_DEPLOY!: string;

  @Expose()
  @IsString()
  @IsOptional()
  PRIVATE_KEY_TOKEN_HOLDER_FOR_TEST!: string;

  @Expose()
  @IsString()
  @IsOptional()
  DEFAULT_PARTNER_PROJECT_LOGO!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  UPDATE_LOYALTY_PROGRESS_PERIOD!: string;

  @Expose()
  @IsString()
  @IsOptional()
  REMOVE_BOTOMETER_REQUEST_PERIOD!: string;

  @Expose()
  @IsString()
  @IsOptional()
  LOYALTY_HANDLER_PERIOD!: string;

  @Expose()
  @IsString()
  @IsOptional()
  GOOGLE_TRANSLATE_DEV_PROJECT!: string;

  @Expose()
  @IsString()
  @IsOptional()
  GOOGLE_TRANSLATE_DEV_KEY_ID!: string;

  @Expose()
  @IsString()
  @IsOptional()
  GOOGLE_TRANSLATE_DEV_KEY!: string;

  @Expose()
  @IsString()
  @IsOptional()
  GOOGLE_TRANSLATE_DEV_CLIENT_EMAIL!: string;

  @Expose()
  @IsString()
  @IsOptional()
  GOOGLE_TRANSLATE_DEV_CLIENT_ID!: string;

  @Expose()
  @IsString()
  @IsOptional()
  GOOGLE_TRANSLATE_DEV_AUTH_URI!: string;

  @Expose()
  @IsString()
  @IsOptional()
  GOOGLE_TRANSLATE_DEV_TOKEN_URI!: string;

  @Expose()
  @IsString()
  @IsOptional()
  GOOGLE_TRANSLATE_DEV_AUTH!: string;

  @Expose()
  @IsString()
  @IsOptional()
  GOOGLE_TRANSLATE_DEV_CLIENT!: string;

  @Expose()
  @IsString()
  @IsOptional()
  SET_AG_TOKENS_AVAILABLE_TO_CLAIM!: string;

  @Expose()
  @IsString()
  UPDATE_LOYALTY_PROJECTS_TRENDING_PERIOD!: string;

  @Expose()
  @IsString()
  @IsOptional()
  TRENDING_DATES!: number;

  @Expose()
  @IsString()
  @IsOptional()
  TRENDING_TOP_RECORDS!: number;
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
