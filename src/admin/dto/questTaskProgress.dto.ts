import { IsDate, IsNumber } from 'class-validator';
import { EmailTaskProgressDto, OpenAnswerTaskProgressDto } from './openAnswerProgressTasks.dto';
import { MentionTwitterTaskDto, QuoteRetweetTaskDto } from './twitterTasksBody.dto';

export abstract class BaseQuestTaskProgressDto {
  @IsNumber()
  taskId: number;

  @IsNumber()
  questId: number;

  @IsNumber()
  userId: number;

  taskType: string;

  @IsDate()
  createdDate: Date;

  @IsDate()
  updatedDate: Date;

  @IsDate()
  completedAt: Date;

  @IsNumber()
  earnedPoints: number;

  @IsNumber()
  earnedAdditionalPoints: number;
}

export type QuestTaskProgressDto =
  | EmailTaskProgressDto
  | OpenAnswerTaskProgressDto
  | QuoteRetweetTaskDto
  | MentionTwitterTaskDto;
