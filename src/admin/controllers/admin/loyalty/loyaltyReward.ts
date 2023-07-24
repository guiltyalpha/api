import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';
import {
  createLoyaltyReward,
  deleteLoyaltyReward,
  getLoyaltyReward,
  getLoyaltyRewards,
} from '../../../services/loyalty/loyaltyReward';
import { CreateLoyaltyRewardDto } from '../../../../db/types/interfaces/loyalty/reward';

@Route('admin/loyalty-project/:projectId/loyalty-reward')
@Tags('loyalty-reward')
@Security('jwt')
export class LoyaltyRewardController extends Controller {
  @Get()
  public getLoyaltyRewards(@Path() projectId: number) {
    return getLoyaltyRewards(projectId);
  }
  /**
   * Get loyaltyReward by projectId and loyaltyRewardId
   */
  @Get('{loyaltyRewardId}')
  public getProjectById(@Path() loyaltyRewardId: number) {
    return getLoyaltyReward(loyaltyRewardId);
  }

  /**
   * Create new loyaltyReward
   */
  @Post()
  public async createLoyaltyReward(@Path() projectId: number, @Body() createRewardDto: CreateLoyaltyRewardDto) {
    const reward = await createLoyaltyReward(projectId, createRewardDto);
    return { id: reward.id };
  }

  /**
   * Delete loyaltyReward by loyaltyRewardId
   */
  @Delete('{loyaltyRewardId}')
  public async deleteLoyaltyReward(@Path() loyaltyRewardId: number) {
    await deleteLoyaltyReward(loyaltyRewardId);

    return { success: true };
  }
}
