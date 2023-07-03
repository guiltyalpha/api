import { DailyTaskProgressBody } from './dailyTask.types';
import { QuizProgressBody } from './quiz.types';
import { ImageUploadTaskProgressBody } from './imageUploadTask.types';
import { SuggestionTaskProgressBody } from './suggestion.types';
import { TwitterTaskProgressBody } from './twitterUnlimited.types';
import { OnChainTaskProgressBody } from './onChainTask.type';
import { InviteTaskProgressBody } from './inviteTask.types';

export type TaskProgressBody =
  | DailyTaskProgressBody[]
  | QuizProgressBody[]
  | ImageUploadTaskProgressBody
  | SuggestionTaskProgressBody
  | TwitterTaskProgressBody
  | OnChainTaskProgressBody
  | InviteTaskProgressBody;
