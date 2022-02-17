import { IsInt, IsNotEmpty, IsString, validate } from 'class-validator';
import { Expose, plainToClass } from 'class-transformer';

import { MainConfigDto } from '../../shared/config';

class ConfigDto extends MainConfigDto {
  @Expose()
  @IsInt()
  @IsNotEmpty()
  APP_PORT!: number;
}

let config: ConfigDto;

export const getConfig = () => {
  if (config) return config;

  config = plainToClass(ConfigDto, process.env, {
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
