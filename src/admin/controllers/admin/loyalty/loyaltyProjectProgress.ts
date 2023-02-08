import { Controller, Path, Get, Route, Tags, Security, Post } from 'tsoa';
import { encryptData } from '../../../../shared/crypto';

import { getLoyaltyProjectProgresses } from '../../../services/loyalty/loyaltyProjectProgress';
import { removeDuplicates, transferProgresses } from '../../../services/loyalty/transferProgresses';

@Route('admin/loyalty-project-progresses')
@Tags('loyalty-project')
@Security('jwt')
export class LoyaltyProjectProgressesController extends Controller {
  /**
   * Transfer progresses
   */
  @Post('/transfer')
  public transferProgresses() {
    return transferProgresses();
  }
  /**
   * Transfer progresses
   */
  @Post('/remove-duplicates')
  public removeDuplicates() {
    return removeDuplicates();
  }
  /**
   * Get progress info by project
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return getLoyaltyProjectProgresses(projectId);
  }
}
