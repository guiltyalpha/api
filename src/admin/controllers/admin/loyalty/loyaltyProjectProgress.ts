import { Controller, Path, Get, Route, Tags, Security } from 'tsoa';

import {
  getLoyaltyProjectProgresses,
  getUnlimitedUserStatsByProjectId,
} from '../../../services/loyalty/loyaltyProjectProgress';

@Route('admin/loyalty-project-progresses')
@Tags('loyalty-project')
@Security('jwt')
export class LoyaltyProjectProgressesController extends Controller {
  /**
   * Get progress info by project
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return getLoyaltyProjectProgresses(projectId);
  }
  /**
   * Get progress info by project
   */
  @Get('{projectId}/unlimited-stats')
  public getUnlimitedUserStatsProjectById(@Path() projectId: number) {
    return getUnlimitedUserStatsByProjectId(projectId);
  }
}
