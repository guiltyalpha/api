import { RequestHandler } from 'express';
import { Controller, Path, Body, Post, Put, Delete, Route, Tags, Middlewares, Security } from 'tsoa';
import { bodyValidatingMidlleware } from '../../middlewares/validating';

import {
  createSale,
  deleteProject,
  deleteSale,
  deploySale,
  getProject,
  updateProject,
  updateSale,
} from '../../services/project';
import { CreateSaleDto, UpdateSaleDto } from '../../types/dto/SaleDto';

@Route('admin/sale')
@Tags('sale')
@Security('jwt')
export class SaleController extends Controller {
  /**
   * Create new sale
   */
  @Post()
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(CreateSaleDto))
  public async createSale(@Body() createSaleDto: CreateSaleDto) {
    const saleId = await createSale(createSaleDto);

    return { id: saleId };
  }

  /**
   * Update sale by saleId
   */
  @Put('{saleId}')
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(UpdateSaleDto))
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
