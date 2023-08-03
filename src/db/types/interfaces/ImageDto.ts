import { Expose } from 'class-transformer';
import { IsEnum, IsInstance, IsNumber, Max } from 'class-validator';
import { constants } from '../../../server/config/constants';

export enum ImageMimeType {
  JPEG = 'image/jpeg',
  PNG = 'image/png',
  GIF = 'image/gif',
  SVG = 'image/svg+xml',
}

export class ImageDto {
  @Expose()
  name!: string;

  @Expose()
  @IsInstance(Buffer)
  data!: Buffer;

  @Expose()
  @IsNumber()
  @Max(constants.maxImageSize - 1, { context: { value: constants.maxImageSize - 1 } })
  size!: number;

  @Expose()
  @IsEnum(ImageMimeType, { context: { values: Object.values(ImageMimeType) } })
  mimeType!: ImageMimeType;
}
