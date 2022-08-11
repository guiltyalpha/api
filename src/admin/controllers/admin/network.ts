import { UpdateNetworkDto } from './../../types/dto/CreateNetworkDto';
import { Controller, Body, Post, Route, Tags, Security, Get, Put, Patch, Delete } from 'tsoa';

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
    return getNetworks();
  }

  /**
   * create network
   */
  @Post()
  public async createNetwork(@Body() createNetworkDto: CreateNetworkDto) {
    const networkId = await createNetwork(createNetworkDto);
    return { id: networkId };
  }

  /**
   * update network
   */
  @Put('{networkId}')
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
