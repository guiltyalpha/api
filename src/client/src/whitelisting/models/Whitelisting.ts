import { SocialTask, WhitelistForProject } from '@common/interfaces';

export interface WhitelistData extends Omit<WhitelistForProject, 'socialTasks'> {}

export interface TaskData extends SocialTask {
  isCompleted?: boolean,
}
