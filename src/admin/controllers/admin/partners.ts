import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';
import { createPartner, deletePartner, getAllPartners, updatePartner } from '../../services/partner';
import { CreatePartnerDto, UpdatePartnerDto } from '../../../db/types/interfaces/PartnerDto';

@Route('admin/partner')
@Tags('partner')
@Security('jwt')
export class PartnerController extends Controller {
  /**
   * Get all partners
   */
  @Get()
  public getPartners() {
    return getAllPartners();
  }

  /**
   * Create new partner
   */
  @Post()
  public async createPartner(@Body() createPartnerDto: CreatePartnerDto) {
    const partnerId = await createPartner(createPartnerDto);
    return { id: partnerId };
  }

  /**
   * Update partner by partnerId
   */
  @Put('{partnerId}')
  public async updatePartner(@Path() partnerId: number, @Body() updatePartnerDto: UpdatePartnerDto) {
    await updatePartner(partnerId, updatePartnerDto);

    return { success: true };
  }

  /**
   * Delete partner by partnerId
   */
  @Delete('{partnerId}')
  public async deletePartner(@Path() partnerId: number) {
    await deletePartner(partnerId);

    return { success: true };
  }
}
