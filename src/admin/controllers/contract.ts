import { RequestHandler } from 'express';
import { Controller, Body, Post, Route, Tags, Middlewares, Security } from 'tsoa';

import { bodyValidatingMidlleware } from '../middlewares';
import { mintNfts, setupContract } from '../services/setupContract';
import { MintContractDto } from '../types/dto/MintContractDto';
import { SetupContractDto } from '../types/dto/SetupContractDto';

@Route('cpad')
@Tags('cpad')
@Security('jwt')
export class CpadController extends Controller {
  /**
   * setup contract
   */
  @Post('setup')
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(SetupContractDto))
  public createProject(@Body() setupContractDto: SetupContractDto) {
    return setupContract(setupContractDto);
  }

  /**
   * Mint nft
   */
  @Post('mint')
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(MintContractDto))
  public mintNfts(@Body() mintContractDto: MintContractDto) {
    return mintNfts(mintContractDto);
  }
}
