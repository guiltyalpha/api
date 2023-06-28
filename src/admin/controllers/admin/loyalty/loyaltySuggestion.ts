import { Body, Controller, Get, Post, Request, Route, Security, Tags } from 'tsoa';
import { ReadableString } from '../../../helpers';
import { getLoyaltySuggestions, setStatusLoyaltySuggestion } from '../../../services/loyalty/loyaltySuggestion';
import { ChangeStatusSuggestionDto } from '../../../types/dto/loyalty/LoyaltySuggestionDto';
import { suggestionsModel } from '../../../../db/models/suggestionsModel';

@Route('admin/loyalty-suggestion')
@Tags('loyalty-suggestion')
@Security('jwt')
export class LoyaltySuggestionController extends Controller {
  /**
   * Decrypt emails
   */
  @Get('decrypt-suggestion-emails')
  public async decryptSuggestionEmails() {
    return suggestionsModel.decryptEmails();
  }

  /**
   * Get all on review suggestions
   */
  @Get()
  public async getLoyaltySuggestions(@Request() req: any) {
    const data = await getLoyaltySuggestions();
    req.res.set('Content-Type', 'text/csv');
    req.res.set('Content-disposition', `attachment; filename=suggestions.csv`);
    const stream = new ReadableString(data);
    await new Promise((resolve, reject) => {
      stream
        .pipe(req.res)
        .on('error', (error) => {
          reject(error);
        })
        .on('end', () => {
          resolve({});
        });
    });
    return;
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
