import { Body, Controller, Get, Post, Query, Route, Security, Tags } from 'tsoa';
import { getLoyaltySuggestions, setStatusLoyaltySuggestion } from '../../../services/loyalty/loyaltySuggestion';
import { ChangeStatusSuggestionDto } from '../../../types/dto/loyalty/LoyaltySuggestionDto';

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

  /**
   * Set suggestion status confirmed or rejected by list of id
   */
  @Post()
  public async setStatusLoyaltySuggestion(@Body() statusDto: ChangeStatusSuggestionDto) {
    await setStatusLoyaltySuggestion(statusDto);

    return { success: true };
  }
}
