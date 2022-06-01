import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class ShortLinkDto {
  @Expose()
  @IsString()
  shortLink!: string;

  @Expose()
  @IsString()
  source!: string;
}

export class ShortLinkDeleteDto {
  @Expose()
  @IsString()
  shortLink!: string;
}
