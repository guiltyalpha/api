import { LoyaltyTaskType, PartnerTask } from '../../../interfaces/loyalty';
import { IsEthereumAddress, IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';
import {
  BlockchainUserTaskBody,
  ITokenBaseTaskBody,
  NFTTokenTaskBody,
  ValueHolderTaskBody
} from "../../../interfaces/loyalty/tasks";
import { TNFTTokenTypes } from '../../../../../shared/types/interfaces/common/blockchain.types';

export abstract class CreatingLoyaltyTaskDto {
  title!: string;
  points!: number;
  startAt?: Date | null;
  languages?: Array<string>;
  endAt?: Date | null;
}

export abstract class UpdatingLoyaltyTaskDto {
  title?: string | null;
  points?: number | null;
  startAt?: Date | null;
  endAt?: Date | null;
}

// VisitLink ---------- START
export class CreateVisitLinkLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.VisitLink;
  link!: string;
  description!: string;
}

export class UpdateVisitLinkLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.VisitLink;
  link?: string;
  description?: string;
}
// VisitLink ------------ END

// Fulfilled ---------- START
export class CreateFulfilledLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.Fulfilled;
  description!: string;
  answers!: Array<string>;
}

export class UpdateFulfilledLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.Fulfilled;
  description?: string;
  answers?: Array<string> | null;
}
// Fulfilled ------------ END

// ReferralLink ------- START
export class CreateReferralLinkLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.ReferralLink;
  redirectLink!: string;
  description!: string;
}

export class UpdateReferralLinkLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.ReferralLink;
  redirectLink?: string | null;
  description?: string;
}
// ReferralLink --------- END
// Partner ------- START
export class CreatePartnerLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.Partner;
  description!: string;
  partnerTask!: PartnerTask;
}

export class UpdatePartnerLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.Partner;
  description?: string;
  partnerTask?: PartnerTask;
}
// Partner --------- END

// SignUp ------- START
export class CreateSignUpLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.SignUp;
  description!: string;
  onboardingTitle!: string;
  onboardingDescription!: string;
  isOnboardingTask!: boolean;
}

export class UpdateSignUpLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.SignUp;
  description?: string;
  onboardingTitle?: string;
  onboardingDescription?: string;
  isOnboardingTask?: boolean;
}
// SignUp --------- END

// WatchVideo ------- START
export class CreateWatchVideoLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.WatchVideo;
  description!: string;
  onboardingTitle!: string;
  onboardingDescription!: string;
  videoId!: string;
  isOnboardingTask!: boolean;
}

export class UpdateWatchVideoLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.WatchVideo;
  description?: string;
  onboardingTitle?: string;
  onboardingDescription?: string;
  videoId?: string;
  isOnboardingTask?: boolean;
}
// WatchVideo --------- END

// CompletedOnboarding ------- START
export class CreateCompletedOnboardingLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.CompletedOnboarding;
  description!: string;
  buttonText!: string;
  linkTitle!: string;
}

export class UpdateCompletedOnboardingLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.CompletedOnboarding;
  description?: string | null;
  buttonText?: string | null;
  linkTitle?: string | null;
}
// CompletedOnboarding --------- END

abstract class BaseTokenTask extends CreatingLoyaltyTaskDto {
  @IsNotEmpty()
  @IsString()
  description: string;

  @IsEthereumAddress()
  address: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  minTokenAmount: number;

  @IsNotEmpty()
  @IsNumber()
  chainId: number;
}

export class CreateTokenLoyaltyTaskDto extends BaseTokenTask {
  type: LoyaltyTaskType.Token;
}

export class CreateNFTokenLoyaltyTaskDto extends BaseTokenTask implements NFTTokenTaskBody {
  @IsNotEmpty()
  standard: TNFTTokenTypes;

  type: LoyaltyTaskType.NFTToken;
}

export class CreateBlockchainUserLoyaltyTaskDto extends CreatingLoyaltyTaskDto implements BlockchainUserTaskBody {
  @IsNotEmpty()
  @IsString()
  description: string;

  @IsNumber()
  @Min(1)
  minTransactions: number;

  @IsNotEmpty()
  @IsNumber()
  chainId: number;

  type: LoyaltyTaskType.BlockchainUser;
}

export class CreateValueHolderTaskBodyLoyaltyTaskDto extends CreatingLoyaltyTaskDto implements ValueHolderTaskBody {
  @IsNotEmpty()
  @IsString()
  description: string;

  @IsNumber()
  @Min(1)
  minUSDValue: number;

  @IsNotEmpty()
  @IsNumber()
  chainId: number;

  type: LoyaltyTaskType.ValueHolder;
}
