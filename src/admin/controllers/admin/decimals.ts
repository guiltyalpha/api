import { RequestHandler } from 'express';
import { Controller, Body, Post, Route, Tags, Security, Middlewares } from 'tsoa';
import { bodyValidatingMidlleware } from '../../middlewares';
import { calculateDecimalsAndExchangeRate } from '../../services/generateData';
import { GenerateDataDto } from '../../types/dto/GenerateDataDto';

@Route('admin/generate-decimals')
@Tags('decimals')
@Security('jwt')
export class DecimalsController extends Controller {
  /**
   * Generate decimals for sale
   */
  @Post()
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(GenerateDataDto))
  public async calculateDecimalsAndExchangeRate(@Body() generateDataDto: GenerateDataDto) {
    return calculateDecimalsAndExchangeRate(generateDataDto);
  }
}
