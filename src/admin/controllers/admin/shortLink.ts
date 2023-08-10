import { Controller, Body, Post, Route, Tags, Security, Delete, Get, Path, Put } from 'tsoa';

import { addShortLink, deleteShortLink, getAllShortLink, updateShortLinkById } from '../../services/shortLink';
import { createShortLinkDto, updateShortLinkDto } from '../../../db/types/interfaces/ShortDto';

@Route('admin/short-link')
@Tags('short-link')
@Security('jwt')
export class ShortLinkController extends Controller {
  /**
   * get all short links
   */
  @Get()
  public async getAllShortLinks() {
    return getAllShortLink();
  }

  /**
   * generate short link
   */
  @Post()
  public async addShortLink(@Body() shortLinkDto: createShortLinkDto) {
    const id = await addShortLink(shortLinkDto);
    return { id };
  }

  /**
   * update short link
   */
  @Put('{id}')
  public async updateShortLink(@Path() id: number, @Body() shortLinkDto: updateShortLinkDto) {
    await updateShortLinkById(id, shortLinkDto);
    return { success: true };
  }

  /**
   * Delete short link
   */
  @Delete('{id}')
  public async deleteShortLink(@Path() id: number) {
    await deleteShortLink(id);

    return { success: true };
  }
}
