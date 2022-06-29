import { RequestHandler } from 'express';
import { Controller, Body, Post, Route, Tags, Security, Get, Middlewares, Delete } from 'tsoa';
import { bodyValidatingMidlleware } from '../../middlewares';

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
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(ShortLinkDto))
  public async addShortLink(@Body() shortLinkDto: ShortLinkDto) {
    await addShortLink(shortLinkDto);
    return { success: true };
  }

  /**
   * Delete short link
   */
  @Delete()
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(ShortLinkDto))
  public async deleteShortLink(@Body() shortLinkDto: ShortLinkDto) {
    await deleteShortLink(shortLinkDto);

    return { success: true };
  }
}
