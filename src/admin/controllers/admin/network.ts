import { RequestHandler } from 'express';
import { Controller, Body, Post, Route, Tags, Security, Middlewares } from 'tsoa';

import { bodyValidatingMidlleware } from '../../middlewares';
import { createNetwork } from '../../services/network';
import { CreateNetworkDto } from '../../types/dto/CreateNetworkDto';

@Route('admin/network')
@Tags('network')
@Security('jwt')
export class NetworkController extends Controller {
  /**
   * create network
   */
  @Post()
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(CreateNetworkDto))
  public async createNetwork(@Body() createNetworkDto: CreateNetworkDto) {
    await createNetwork(createNetworkDto);
    return { success: true };
  }
}
