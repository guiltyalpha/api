import { Controller, Body, Post, Route, Tags, Security } from 'tsoa';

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
  public createProject(@Body() setupContractDto: SetupContractDto) {
    return setupContract(setupContractDto);
  }

  /**
   * Mint nft
   */
  @Post('mint')
  public mintNfts(@Body() mintContractDto: MintContractDto) {
    return mintNfts(mintContractDto);
  }
}
