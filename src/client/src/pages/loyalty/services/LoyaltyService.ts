import { api } from '@services';
import { GetEvent } from '@common/interfaces';

export class LoyaltyService {
  public static getLoyaltyEvent(): Promise<GetEvent> {
    return api.get("loyalty-event");
  }
}
