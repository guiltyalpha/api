import { LoyaltyTaskType } from '../../../../../shared/types/interfaces/loyalty';
import { CreatingLoyaltyTaskDto, UpdatingLoyaltyTaskDto } from './loyaltyTask';

// Suggestion ------- START
export class CreateSuggestionLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.Suggestion;
  description!: string;
}

export class UpdateSuggestionLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.Suggestion;
  description?: string;
}
// Suggestion --------- END

// MultipleSuggestion ------- START
export class CreateMultipleSuggestionLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.MultipleSuggestion;
  description!: string;
  attempts!: number;
  pointsPerConfirmed!: number;
}

export class UpdateMultipleSuggestionLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.MultipleSuggestion;
  description?: string;
  attempts?: number;
  pointsPerConfirmed!: number;
}
// MultipleSuggestion --------- END

// Email ------- START
export class CreateEmailLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.Email;
  description!: string;
}

export class UpdateEmailLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.Email;
  description?: string;
}
// Email --------- END
