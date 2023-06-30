import { DailyTaskProgressBody } from './dailyTask.types';
import { QuizProgressBody } from './quiz.types';
import { ImageUploadTaskProgressBody } from './imageUploadTask.types';
import { SuggestionTaskProgressBody } from './suggestion.types';

export type TaskProgressBody =
  | DailyTaskProgressBody[]
  | QuizProgressBody[]
  | ImageUploadTaskProgressBody
  | SuggestionTaskProgressBody;
