import { Controller, Body, Post, Route, Tags, Security, Get, Put, Patch, Delete } from 'tsoa';

import { createToken, deleteToken, getTokens, updateToken } from '../../services/token';
import { UpdateTokenDto } from '../../../db/types/interfaces/TokenDto';
import { CreateContractDto } from '../../../db/types/interfaces/contractDto';

@Route('admin/token')
@Tags('token')
@Security('jwt')
export class TokenController extends Controller {
  /**
   * get all tokens
   */
  @Get()
  public getToken() {
    return getTokens();
  }

  /**
   * create token
   */
  @Post()
  public async createToken(@Body() createTokenDto: CreateContractDto) {
    const tokenId = await createToken(createTokenDto);
    return { id: tokenId };
  }

  /**
   * update token
   */
  @Put('{tokenId}')
  public async updateTokenById(@Patch() tokenId: number, @Body() updateTokenDto: UpdateTokenDto) {
    await updateToken(tokenId, updateTokenDto);
    return { success: true };
  }

  /**
   * delete token
   */
  @Delete('{tokenId}')
  public async deleteTokenById(@Patch() tokenId: number) {
    await deleteToken(tokenId);
    return { success: true };
  }
}
