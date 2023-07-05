import { SuggestionStatus } from '../loyalty';

export interface SuggestionTaskProgressBody {
  description: string;
  email: string;
  status: SuggestionStatus | null;
}
