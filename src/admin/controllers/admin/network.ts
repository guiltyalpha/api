import { UpdateNetworkDto } from './../../types/dto/CreateNetworkDto';
import { RequestHandler } from 'express';
import { Controller, Body, Post, Route, Tags, Security, Middlewares, Get, Put, Patch, Delete } from 'tsoa';

import { bodyValidatingMidlleware } from '../../middlewares';
import { createNetwork, deleteNetwork, getNetworks, updateNetwork } from '../../services/network';
import { CreateNetworkDto } from '../../types/dto/CreateNetworkDto';

@Route('admin/network')
@Tags('network')
@Security('jwt')
export class NetworkController extends Controller {
  /**
   * get all networks
   */
  @Get()
  public getNetwork() {
    throw new Error('test error');
    return getNetworks();
  }

  /**
   * create network
   */
  @Post()
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(CreateNetworkDto))
  public async createNetwork(@Body() createNetworkDto: CreateNetworkDto) {
    await createNetwork(createNetworkDto);
    return { success: true };
  }

  /**
   * update network
   */
  @Put('{networkId}')
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(UpdateNetworkDto))
  public async updateNetworkById(@Patch() networkId: number, @Body() updateNetworkDto: UpdateNetworkDto) {
    await updateNetwork(networkId, updateNetworkDto);
    return { success: true };
  }

  /**
   * delete network
   */
  @Delete('{networkId}')
  public async deleteNetworkById(@Patch() networkId: number) {
    await deleteNetwork(networkId);
    return { success: true };
  }
}
