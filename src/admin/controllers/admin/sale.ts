import { Controller, Path, Body, Post, Put, Delete, Route, Tags, Security } from 'tsoa';

import { createSale, deleteSale, deploySale, updateSale } from '../../services/project/sale';
import { CreateSaleDto, UpdateSaleDto } from '../../../db/types/interfaces/SaleDto';

@Route('admin/sale')
@Tags('sale')
@Security('jwt')
export class SaleController extends Controller {
  /**
   * Create new sale
   */
  @Post()
  public async createSale(@Body() createSaleDto: CreateSaleDto) {
    const saleId = await createSale(createSaleDto);

    return { id: saleId };
  }

  /**
   * Update sale by saleId
   */
  @Put('{saleId}')
  public async updateSale(@Path() saleId: number, @Body() updateSaleDto: UpdateSaleDto) {
    await updateSale(saleId, updateSaleDto);

    return { success: true };
  }

  /**
   * Delete sale by saleId
   */
  @Delete('{saleId}')
  public async deleteSale(@Path() saleId: number) {
    await deleteSale(saleId);

    return { success: true };
  }

  /**
   * Deploy sale by saleId
   */
  @Post('{saleId}/deploy')
  public async deploySale(@Path() saleId: number) {
    const result = await deploySale(saleId);

    return result;
  }
}
