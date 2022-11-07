import { Controller, Get, Route, Security, Tags } from 'tsoa';
import { getLoyaltySuggestions } from '../../../services/loyalty/loyaltySuggestion';

@Route('admin/loyalty-suggestion')
@Tags('loyalty-suggestion')
@Security('jwt')
export class LoyaltySuggestionController extends Controller {
  /**
   * Get all on review suggestions
   */
  @Get()
  public getLoyaltySuggestions() {
    return getLoyaltySuggestions();
  }

  // /**
  //  * Delete project by projectId
  //  */
  // @Delete('{projectId}')
  // public async deleteLoyaltyProject(@Path() projectId: number) {
  //   await deleteLoyaltyProject(projectId);

  //   return { success: true };
  // }
}
