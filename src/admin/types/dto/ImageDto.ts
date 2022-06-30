import { ImageMimeType } from '../';

export class ImageDto {
  name!: string;
  data!: Buffer;
  size!: number;
  mimeType!: ImageMimeType;
}
