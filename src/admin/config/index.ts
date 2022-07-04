import { IsInt, IsNotEmpty, IsOptional, IsString, validate } from 'class-validator';
import { Expose, plainToClass } from 'class-transformer';
import { Constants, constants, MainConfigDto } from '../../shared/config';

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
  ADMIN_SECRET!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ADMIN_SALT!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ADMIN_PASSWORD!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ADMIN_LOGIN!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  PRIVATE_KEY_FOR_DEPLOY!: string;

  @Expose()
  @IsString()
  @IsOptional()
  PRIVATE_KEY_TOKEN_HOLDER_FOR_TEST!: string;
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
