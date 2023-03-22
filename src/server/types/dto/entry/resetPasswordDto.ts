import { Expose } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

export class ResetPasswordVerificationSend {
  @Expose()
  @IsString()
  @IsOptional()
  phone?: string;

  @Expose()
  @IsString()
  @IsOptional()
  email?: string;

  @Expose()
  @IsString()
  type!: 'phone' | 'email';
}

export class ResetPasswordVerificationResend {
  @Expose()
  @IsString()
  confirmToken!: string;

  @Expose()
  @IsString()
  type!: 'phone' | 'email';
}

export class ResetPasswordVerificationConfirm {
  @Expose()
  @IsString()
  confirmToken!: string;

  @Expose()
  @IsString()
  code!: string;

  @Expose()
  @IsString()
  type!: 'phone' | 'email';
}

export class ResetPassword {
  @Expose()
  @IsString()
  resetToken!: string;

  @Expose()
  @IsString()
  newPassword!: string;

  @Expose()
  @IsString()
  type!: 'phone' | 'email';
}
