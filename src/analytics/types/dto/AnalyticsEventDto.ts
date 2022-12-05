import { Json } from 'aws-sdk/clients/robomaker';
import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

export class RequestAnalyticsEventDto {
  @Expose()
  @IsString()
  type!: string;

  @Expose()
  @IsString()
  cookieAG!: string;

  @Expose()
  cookieGA?: string | null;

  @Expose()
  fromAddress?: string | null;

  @Expose()
  previousPage?: string | null;

  @Expose()
  currentPageName?: string | null;

  @Expose()
  ipAddress?: string | null;

  @Expose()
  timezone?: string | null;

  @Expose()
  lang?: string | null;

  @Expose()
  country?: string | null;

  @Expose()
  walletConnected?: boolean | null;

  @Expose()
  walletVerifyed?: boolean | null;

  @Expose()
  walletType?: string | null;

  @Expose()
  walletAddress?: string | null;

  @Expose()
  email?: string | null;

  @Expose()
  pushNotofocationId?: string | null;

  @Expose()
  userAgent?: Json | null;
}
