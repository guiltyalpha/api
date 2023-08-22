import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';
import { CreateAdvertisementDto, UpdateAdvertisementDto } from '../../../db/types/interfaces/AdvertisementDto';
import { createAdvertisement, deleteAdvertisement, updateAdvertisement } from '../../services/advertisement';
// @Tags('advertisement')
@Route('admin/advertisement')
// @Tags('advertisement')
// @Security('jwt')
export class AdvertisementsController extends Controller {
  /**
   * Create new Advertisement
   */
  @Post()
  public async createAdvertisement(@Body() createAdvertisementDto: CreateAdvertisementDto) {
    const advertisement = await createAdvertisement(createAdvertisementDto);
    return advertisement;
  }

  /**
   * Update Advertisement by AdvertisementId
   */
  @Put('{advertisementId}')
  public async updateAdvertisement(
    @Path() advertisementId: number,
    @Body() updateAdvertisementDto: UpdateAdvertisementDto,
  ) {
    return await updateAdvertisement(advertisementId, updateAdvertisementDto);
  }

  /**
   * Delete event by eventId
   */
  @Delete('{advertisementId}')
  public async deleteAdvertisement(@Path() advertisementId: number) {
    await deleteAdvertisement(advertisementId);
    return { success: true };
  }
}
