import { Controller, Path, Get, Route, Tags, Security, Post } from 'tsoa';

import { getLoyaltyProjectProgresses } from '../../../services/loyalty/loyaltyProjectProgress';
import { writeCreatingDate } from '../../../services/loyalty/writeCreatingDate';

@Route('admin/loyalty-project-progresses')
@Tags('loyalty-project')
@Security('jwt')
export class LoyaltyProjectProgressesController extends Controller {
  /**
   * writeCreatingDate
   */
  @Post('/write-creating-date')
  public reWrite() {
    return writeCreatingDate();
  }
  /**
   * Get progress info by project
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return getLoyaltyProjectProgresses(projectId);
  }
}
