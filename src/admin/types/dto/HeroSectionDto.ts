import { Expose } from 'class-transformer';
import { IsNumber, IsString } from 'class-validator';

export class HeroSectionDto {
  @Expose()
  @IsString()
  image!: string;

  @Expose()
  @IsString()
  description!: string;

  @Expose()
  @IsNumber()
  projectId!: number;
}
