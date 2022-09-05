import { Expose } from 'class-transformer';
import { IsArray } from 'class-validator';

export class PesonalDataIdsDto {
  @Expose()
  @IsArray()
  ids!: string[];
}
