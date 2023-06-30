import { DailyTaskProgressBody } from './dailyTask.types';
import { OpenQuizProgressBody } from './openQuizProgressBody';
import { ImageUploadTaskProgressBody } from './imageUploadTask.types';
import { SuggestionTaskProgressBody } from './suggestion.types';

export type TaskProgressBody =
  | DailyTaskProgressBody[]
  | OpenQuizProgressBody[]
  | ImageUploadTaskProgressBody
  | SuggestionTaskProgressBody;

export enum TaskProgressType {
  DAILY = 'daily',
  OPEN_QUIZ = 'openQuiz',
  CUSTOM_WEBHOOK = 'customWebhook',
  IMAGE_UPLOAD = 'imageUpload',
  INVITE = 'invite',
}
