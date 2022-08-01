import { api } from '@services';
import { GetEvent } from '@common/interfaces';

export class EventService {
  public static getEvent(): Promise<GetEvent> {
    return api.get("event");
  }
}
