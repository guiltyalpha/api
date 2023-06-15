import { Expose } from 'class-transformer';
import { IsString } from 'class-validator';

<<<<<<<< HEAD:src/server/types/dto/entry/walletEntryDto.ts
export class WalletEntryDto {
  @Expose()
  @IsString()
  address!: string;

  @Expose()
  @IsString()
  signature!: string;
========
export class AddReferralDto {
  @Expose()
  @IsString()
  code!: string;
>>>>>>>> 6a6f7a484d44b8a708290041cde273d4de7ffc42:src/server/types/dto/ResetEmailPasswordDto.ts
}
