import { Controller, Body, Post, Route, Tags, Security, Get, Put, Patch, Delete } from 'tsoa';

import { getTokens, createToken, updateToken, deleteToken } from '../../services/token';
import { CreateTokenkDto, UpdateTokenkDto } from '../../types/dto/TokenkDto';

@Route('admin/token')
@Tags('token')
@Security('jwt')
export class TokenController extends Controller {
  /**
   * get all tokens
   */
  @Get()
  public getTokens() {
    return getTokens();
  }

  /**
   * create token
   */
  @Post()
  public async createToken(@Body() createUpdateTokenkDto: CreateTokenkDto) {
    const tokenkId = await createToken(createUpdateTokenkDto);
    return { id: tokenkId };
  }

  /**
   * update token
   */
  @Put('{tokenkId}')
  public async updateTokenById(@Patch() tokenkId: number, @Body() createUpdateTokenkDto: UpdateTokenkDto) {
    await updateToken(tokenkId, createUpdateTokenkDto);
    return { success: true };
  }

  /**
   * delete token
   */
  @Delete('{tokenkId}')
  public async deleteTokenById(@Patch() tokenkId: number) {
    await deleteToken(tokenkId);
    return { success: true };
  }
}
