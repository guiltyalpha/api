import { EmailTask, OpenAnswerTask } from './OpenAnswerTasks/OpenAnswerTasks';
import { MentionTwitterTask, QuoteRetweetTask } from './TwitterTasksContinualTasks/TwitterTasksContinualTasks';

export type QuestProgressBody =
  | {
      completedTasks: any[];
    } & (OpenAnswerTask | EmailTask | MentionTwitterTask | QuoteRetweetTask);
