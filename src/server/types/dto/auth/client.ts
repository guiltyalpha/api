import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class ClientAuthDto {
  @Expose()
  @IsString()
  signature!: string;
}
