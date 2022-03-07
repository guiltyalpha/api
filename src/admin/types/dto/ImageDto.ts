import { Expose } from 'class-transformer';
import { IsEnum, IsInstance, IsNumber } from 'class-validator';
import { ImageMimeType } from '../';

export class ImageDto {
  @Expose()
  name!: string;

  @Expose()
  @IsInstance(Buffer)
  data!: Buffer;

  @Expose()
  @IsNumber()
  size!: number;

  @Expose()
  @IsEnum(ImageMimeType, { context: { values: Object.values(ImageMimeType) } })
  mimeType!: ImageMimeType;
}
