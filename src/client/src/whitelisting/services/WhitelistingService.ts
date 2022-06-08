import { api, LoggerService } from '@core/services';
import { WhitelistForProject } from '@common/interfaces';
import { TaskData } from '@whitelisting/models';

export default class WhitelistingService {
  public static getSteps(projectLinkTitle: string): Promise<WhitelistForProject> {
    return api.get(`project/${projectLinkTitle}/whitelist`);
  }

  public static updateSocialTasks(id: number, list: Array<TaskData>): Array<TaskData> {
    return list.map((item: TaskData) => item.id === id ? { ...item, isCompleted: true } : item);
  }

  public static rememberCompletedTask(list: Array<TaskData>) {
    const ids = list.reduce((prev, item) => {
      if (item.isCompleted) {
        prev.push(item.id);
      }
      return prev;
    }, []);

    sessionStorage.setItem('a-tasks', JSON.stringify(ids));
  }

  public static restoreCompletedTask(list: Array<TaskData>): Array<TaskData> {
    let tasks = [...list];

    try {
      const ids = JSON.parse(sessionStorage.getItem('a-tasks'));

      ids.forEach((id: number) => {
        tasks = this.updateSocialTasks(id, tasks);
      });
    } catch (e) {
      LoggerService.error('Error during parsing JSON', e);
    }

    return tasks;
  }
}
