import { CompletedFulfilledLoyaltyTaskDto } from './CompletedFulfilledLoyaltyTaskDto';
import { CompletedSuggestionLoyaltyTaskDto } from './CompletedSuggestionLoyaltyTaskDto';

export type CompletedLoyaltyTaskDto = CompletedSuggestionLoyaltyTaskDto | CompletedFulfilledLoyaltyTaskDto;
