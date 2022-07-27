import { api, LoggerService } from '@services';
import { WhitelistForProject } from '@common/interfaces';
import { TaskData, WhitelistSaveData } from '../models';

export class WhitelistingService {
  public static getSteps(projectLinkTitle: string): Promise<WhitelistForProject> {
    return api.get(`project/${projectLinkTitle}/whitelist`);
  }

  public static checkWhitelistCandidate(projectId: number, wallet: string): Promise<{ isWalletWhitelisted: boolean }> {
    return api.post('whitelist/candidate/check', { projectId, wallet });
  }

  public static saveWhitelistCandidate(data: WhitelistSaveData): Promise<{ success: boolean }> {
    return api.post('whitelist/candidate', { ...data });
  }

  public static updateSocialTasks(id: number, list: TaskData[]): TaskData[] {
    return list.map((item: TaskData) => item.id === id ? { ...item, isCompleted: !item.isCompleted } : item);
  }

  public static rememberCompletedTask(list: TaskData[], name: string): Array<number> {
    const ids = list.reduce((prev, item) => {
      if (item.isCompleted) {
        prev.push(item.id);
      }
      return prev;
    }, []);

    sessionStorage.setItem(`a-${name}-tasks`, JSON.stringify(ids));
    return ids;
  }

  public static restoreCompletedTask(list: TaskData[], name: string): TaskData[] {
    let tasks = [...list];
    const savedIds = sessionStorage.getItem(`a-${name}-tasks`);

    if (savedIds) {
      try {
        const ids = JSON.parse(savedIds);

        ids.forEach((id: number) => {
          tasks = this.updateSocialTasks(id, tasks);
        });
      } catch (e) {
        LoggerService.error('Error during parsing JSON', e);
      }
    }

    return tasks;
  }
}
