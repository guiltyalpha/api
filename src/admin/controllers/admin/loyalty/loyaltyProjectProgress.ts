import { Controller, Path, Get, Route, Tags, Security } from 'tsoa';

import {
  getLoyaltyProjectProgresses,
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
}
