export enum ImageMimeType {
  JPEG = 'image/jpeg',
  PNG = 'image/png',
  GIF = 'image/gif',
  SVG = 'image/svg+xml',
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    export interface Request {
      context: Record<string, any> & { formData: Record<string, any> };
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      file: { buffer: Buffer };
    }
  }
}
