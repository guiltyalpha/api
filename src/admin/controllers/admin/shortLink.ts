import { Controller, Body, Post, Route, Tags, Security, Delete } from 'tsoa';

import { addShortLink, deleteShortLink } from '../../services/shortLink';
import { ShortLinkDto } from '../../types/dto/ShortDto';

@Route('admin/short-link')
@Tags('short-link')
@Security('jwt')
export class ShortLinkController extends Controller {
  /**
   * generate short link
   */
  @Post()
  public async addShortLink(@Body() shortLinkDto: ShortLinkDto) {
    await addShortLink(shortLinkDto);
    return { success: true };
  }

  /**
   * Delete short link
   */
  @Delete()
  public async deleteShortLink(@Body() shortLinkDto: ShortLinkDto) {
    await deleteShortLink(shortLinkDto);

    return { success: true };
  }
}
