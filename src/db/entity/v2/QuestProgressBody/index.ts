import { EmailTask, OpenAnswerTask } from './OpenAnswerTasks/OpenAnswerTasks';
import { MentionTwitterTask, QuoteRetweetTask } from './TwitterTasksContinualTasks/TwitterTasksContinualTasks';

export type QuestProgressBody = OpenAnswerTask | EmailTask | MentionTwitterTask | QuoteRetweetTask;
