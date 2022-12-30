import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';
import {
  getLoyaltyProjectTokensEarnRules,
  createLoyaltyProjectTokensEarnRule,
  updateLoyaltyProjectTokensEarnRule,
  deleteLoyaltyProjectTokensEarnRules,
} from '../../../services/loyalty/LoyaltyProjectTokensEarnRule';

import {
  CreateLoyaltyProjectTokensEarnRuleDto,
  UpdateLoyaltyProjectTokensEarnRuleDto,
} from '../../../types/dto/loyalty/LoyaltyProjectTokensEarnRuleDto';

@Route('admin/tokens-earn-rule')
@Tags('loyalty-project-tokens-earn-rule')
@Security('jwt')
export class LoyaltyProjectTokensEarnRuleController extends Controller {
  /**
   * Get LoyaltyProjectTokensEarnRule by projectId
   */
  @Get()
  public getLoyaltyProjectTokensEarnRules() {
    return getLoyaltyProjectTokensEarnRules();
  }

  /**
   * Create new LoyaltyProjectTokensEarnRules
   */
  @Post()
  public async createProjectTokensEarnRule(
    @Body() createLoyaltyProjectTokensEarnRulesDto: CreateLoyaltyProjectTokensEarnRuleDto,
  ) {
    const rules = await createLoyaltyProjectTokensEarnRule(createLoyaltyProjectTokensEarnRulesDto);

    return rules;
  }

  /**
   * Replace LoyaltyProjectTokensEarnRules by rulesId
   */

  @Put('{rulesId}')
  public async ReplaceLoyaltyProjectTokensEarnRule(
    @Path() rulesId: number,
    @Body() replaceLoyaltyProjectTokensEarnRulesDto: UpdateLoyaltyProjectTokensEarnRuleDto,
  ) {
    const rules = await updateLoyaltyProjectTokensEarnRule(rulesId, replaceLoyaltyProjectTokensEarnRulesDto);

    return rules;
  }

  /**
   * Delete LoyaltyProjectTokensEarnRules by rulesId
   */
  @Delete('{rulesId}')
  public async deleteLoyaltyProjectTokensEarnRule(@Path() rulesId: number) {
    await deleteLoyaltyProjectTokensEarnRules(rulesId);

    return { success: true };
  }
}
