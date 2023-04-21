import { IsString, IsUrl, IsNumber } from 'class-validator';
import { CompleteOnboardingTask, SignUpTask, WatchVideoTask } from './OnboardingTasks';
import { ReferralLinkTask, VisitLinkTask } from './LinkTasks';
import { FollowTwitterTask, MentionTwitterTask, QuoteRetweetTwitterTask, RetweetTwitterTask } from './TwitterTasks';
import { RoleDiscordTask } from './DiscordTasks';

export class JoinTelegramTask {
  @IsString()
  chatId: string;

  @IsUrl()
  inviteLink: string;
}

export class JoinDiscordTask {
  @IsString()
  chatId: string;

  @IsUrl()
  inviteLink: string;
}

export class OpenQuizTask {
  @IsString({ each: true })
  answers: string[];
}

export class PartnerQuestTask {
  @IsString()
  projectId: string;

  @IsNumber()
  tasksCount: number;

  @IsUrl()
  projectLink: string;
}

export type QuestTaskBody =
  | SignUpTask
  | WatchVideoTask
  | CompleteOnboardingTask
  | VisitLinkTask
  | ReferralLinkTask
  | FollowTwitterTask
  | RetweetTwitterTask
  | QuoteRetweetTwitterTask
  | MentionTwitterTask
  | RoleDiscordTask
  | JoinDiscordTask
  | OpenQuizTask
  | PartnerQuestTask
  | JoinTelegramTask;

export type AdditionalQuestTaskBody = MentionTwitterTask | QuoteRetweetTwitterTask;
