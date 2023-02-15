import { Controller, Path, Get, Route, Tags, Security, Post } from 'tsoa';

import { getLoyaltyProjectProgresses } from '../../../services/loyalty/loyaltyProjectProgress';
import { recalculateProgresses } from '../../../services/loyalty/recalculateProgresses';

@Route('admin/loyalty-project-progresses')
@Tags('loyalty-project')
@Security('jwt')
export class LoyaltyProjectProgressesController extends Controller {
  /**
   * Transfer progresses
   */
  @Post('/recalculate')
  public recalculate() {
    return recalculateProgresses();
  }
  /**
   * Get progress info by project
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return getLoyaltyProjectProgresses(projectId);
  }
}
