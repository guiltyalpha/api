import { Controller, Path, Get, Route, Tags, Security, Post } from 'tsoa';
import { encryptData } from '../../../../shared/crypto';

import { getLoyaltyProjectProgresses } from '../../../services/loyalty/loyaltyProjectProgress';
import { transferProgresses } from '../../../services/loyalty/transferProgresses';

@Route('admin/loyalty-project-progresses')
@Tags('loyalty-project')
@Security('jwt')
export class LoyaltyProjectProgressesController extends Controller {
  /**
   * Transfer progresses
   */
  @Get('/test')
  public test() {
    return encryptData('test@test.com');
  }
  /**
   * Transfer progresses
   */
  @Post('/transfer')
  public transferProgresses() {
    return transferProgresses();
  }
  /**
   * Get progress info by project
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return getLoyaltyProjectProgresses(projectId);
  }
}
