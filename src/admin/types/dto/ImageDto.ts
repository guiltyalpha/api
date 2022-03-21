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
  @Max(config.maxImageSize - 1, { context: { value: config.maxImageSize - 1 } })
  size!: number;

  @Expose()
  @IsEnum(ImageMimeType, { context: { values: Object.values(ImageMimeType) } })
  mimeType!: ImageMimeType;
}
