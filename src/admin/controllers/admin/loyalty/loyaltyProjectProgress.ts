import { Controller, Path, Get, Route, Tags, Security, Post } from 'tsoa';

import { addLastCompletedAt, getLoyaltyProjectProgresses } from '../../../services/loyalty/loyaltyProjectProgress';
import { updateTrendingLoyaltyProjects } from '../../../services/loyalty/loyaltyProjectTrending';
import { writeCreatingDate } from '../../../services/loyalty/writeCreatingDate';

@Route('admin/loyalty-project-progresses')
@Tags('loyalty-project')
@Security('jwt')
export class LoyaltyProjectProgressesController extends Controller {
  /**
   * writeCreatingDate
   */

  @Post('/addLastCompletedAt')
  public addLastCompletedAt() {
    return addLastCompletedAt();
  }

  @Post('/write-creating-date')
  public reWrite() {
    return writeCreatingDate();
  }
  /**
   * writeCreatingDate
   */
  @Post('/update-trending-projects')
  public updateTrendingProjects() {
    return updateTrendingLoyaltyProjects();
  }
  /**
   * Get progress info by project
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return getLoyaltyProjectProgresses(projectId);
  }
}
