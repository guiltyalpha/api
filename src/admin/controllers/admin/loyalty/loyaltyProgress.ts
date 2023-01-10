import { Controller, Get, Route, Tags, Security } from 'tsoa';
import { purgeAdditionalProgramStatsUsers } from '../../../../server/services/loyalty/additionalProgram/updateProgress/purge';

@Route('admin/loyalty-progress')
@Tags('loyalty-task')
@Security('jwt')
export class LoyaltyProgressController extends Controller {
  /**
   * purge progresses
   */
  @Get('/purge')
  public async purgeLoyaltyProgresses() {
    await purgeAdditionalProgramStatsUsers();
    return { success: true };
  }
}
