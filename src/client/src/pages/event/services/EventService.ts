import { api } from '@services';
import { GetEvent } from '@common/interfaces';

export class EventService {
  public static getEvents(): Promise<GetEvent> {
    return api.get("event");
  }

  public static getEvent(link: string): Promise<GetEvent> {
    return api.get(`event/${link}`);
  }

  public static getLoyaltyEvent(): Promise<GetEvent> {
    return api.get(`loyalty-event`);
  }
}
