import { DailyTaskProgressBody } from './dailyTask.types';
import { OpenQuizProgressBody } from './openQuizProgressBody';

export type TaskProgressBody = DailyTaskProgressBody[] | OpenQuizProgressBody[];

export enum TaskProgressType {
  DAILY = 'daily',
  OPEN_QUIZ = 'openQuiz',
  CUSTOM_WEBHOOK = 'customWebhook',
}
