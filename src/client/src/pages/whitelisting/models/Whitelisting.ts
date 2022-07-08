import { SocialTask, WhitelistForProject } from '@common/interfaces';

export type WhitelistData = Omit<WhitelistForProject, 'socialTasks'>;

export interface TaskData extends SocialTask {
  isCompleted?: boolean,
}

export interface WhitelistSaveData {
  projectId: number
  fullName: string
  email: string
  wallet: string
  twitter: string
  telegram: string
  reCaptchaToken?: string
}
