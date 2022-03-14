import { Expose } from 'class-transformer';
import { IsEnum, IsInstance, IsNumber, Max } from 'class-validator';
import { ImageMimeType } from '../';
import { getConfig } from '../../config';

const config = getConfig();
export class ImageDto {
  @Expose()
  name!: string;

  @Expose()
  @IsInstance(Buffer)
  data!: Buffer;

  @Expose()
  @IsNumber()
  @Max(config.maxImageSize, { context: { value: config.maxImageSize } })
  size!: number;

  @Expose()
  @IsEnum(ImageMimeType, { context: { values: Object.values(ImageMimeType) } })
  mimeType!: ImageMimeType;
}
