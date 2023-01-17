import { Controller, Path, Body, Get, Post, Delete, Route, Tags, Security } from 'tsoa';
import {
  getLoyaltyProjectTokensEarnRules,
  createOrReplaceProjectTokensEarnRule,
  deleteLoyaltyProjectTokensEarnRules,
} from '../../../services/loyalty/LoyaltyProjectTokensEarnRule';

import { CreateOrReplaceProjectTokensEarnRule } from '../../../types/dto/loyalty/LoyaltyProjectTokensEarnRuleDto';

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
  public async createOrReplaceProjectTokensEarnRule(
    @Body() createLoyaltyProjectTokensEarnRulesDto: CreateOrReplaceProjectTokensEarnRule,
  ) {
    const rules = await createOrReplaceProjectTokensEarnRule(createLoyaltyProjectTokensEarnRulesDto);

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
