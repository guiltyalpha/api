import { api } from '@core/services';
import { GetProject } from '@common/interfaces';

export default class ShortenerService {
  public static getShortenerData(param: string): Promise<GetProject> {
    return api.shortenerGet(param);
  }
}
