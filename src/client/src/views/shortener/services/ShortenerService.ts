import { api } from '@base/services';
import { GetProject } from '@common/interfaces';

export class ShortenerService {
  public static getShortenerData(param: string): Promise<GetProject> {
    return api.shortenerGet(param);
  }
}
