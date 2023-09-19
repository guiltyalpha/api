import { IsInt, IsNotEmpty, IsString } from 'class-validator';
import { Expose, plainToClass, Type } from 'class-transformer';
import 'reflect-metadata';

export namespace NotificationsConfig {
  class ConfigDto {
    @Expose()
    @IsString()
    @IsNotEmpty()
    APP_HOST!: string;

    @Type(() => Number)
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
    DATADOG_API_KEY!: string;

    @Expose()
    @IsString()
    @IsNotEmpty()
    DATADOG_SERVICE_NAME!: string;
  }

  export const getConfig = (): ConfigDto => {
    const config = plainToClass(ConfigDto, process.env, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });
    return config;
  };
}
