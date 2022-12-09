import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';
import {
  getLoyaltyProjectTokensEarnRules,
  createLoyaltyProjectTokensEarnRule,
  replaceLoyaltyProjectTokensEarnRule,
  deleteLoyaltyProjectTokensEarnRules,
} from '../../../services/loyalty/LoyaltyProjectTokensEarnRule';

import {
  CreateLoyaltyProjectTokensEarnRuleDto,
  ReplaceLoyaltyProjectTokensEarnRuleDto,
} from '../../../types/dto/loyalty/LoyaltyProjectTokensEarnRuleDto';

@Route('admin/loyalty-project/:projectId/loyalty-project-tokens-earn-rule')
@Tags('loyalty-project-tokens-earn-rule')
@Security('jwt')
export class LoyaltyProjectTokensEarnRuleController extends Controller {
  /**
   * Get LoyaltyProjectTokensEarnRule by projectId
   */
  @Get()
  public getLoyaltyProjectTokensEarnRules(@Path() projectId: number) {
    return getLoyaltyProjectTokensEarnRules(projectId);
  }

  /**
   * Create new LoyaltyProjectTokensEarnRules
   */
  @Post()
  public async createOrReplaceLoyaltyProjectTokensEarnRule(
    @Path() projectId: number,
    @Body() createLoyaltyProjectTokensEarnRulesDto: CreateLoyaltyProjectTokensEarnRuleDto,
  ) {
    const rules = await createLoyaltyProjectTokensEarnRule(projectId, createLoyaltyProjectTokensEarnRulesDto);

    return { rules: rules };
  }

  /**
   * Replace LoyaltyProjectTokensEarnRules by projectId
   */

  @Put()
  public async ReplaceLoyaltyProjectTokensEarnRule(
    @Path() projectId: number,
    @Body() replaceLoyaltyProjectTokensEarnRulesDto: ReplaceLoyaltyProjectTokensEarnRuleDto,
  ) {
    const rules = await replaceLoyaltyProjectTokensEarnRule(projectId, replaceLoyaltyProjectTokensEarnRulesDto);

    return { rules: rules };
  }

  /**
   * Delete LoyaltyProjectTokensEarnRules by projectId
   */
  @Delete('{LoyaltyProjectTokensEarnRuleId}')
  public async deleteLoyaltyProjectTokensEarnRule(@Path() projectId: number) {
    await deleteLoyaltyProjectTokensEarnRules(projectId);

    return { success: true };
  }
}
