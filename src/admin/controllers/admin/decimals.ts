import { Controller, Body, Post, Route, Tags, Security } from 'tsoa';
import { calculateDecimalsAndExchangeRate } from '../../services/generateData';
import { GenerateDataDto } from '../../../db/types/interfaces/GenerateDataDto';

@Route('admin/generate-decimals')
@Tags('decimals')
@Security('jwt')
export class DecimalsController extends Controller {
  /**
   * Generate decimals for sale
   */
  @Post()
  public async calculateDecimalsAndExchangeRate(@Body() generateDataDto: GenerateDataDto) {
    return calculateDecimalsAndExchangeRate(generateDataDto);
  }
}
