import { Controller, Body, Get, Post, Route, Tags, Security } from 'tsoa';
import { getReferralRanksRules, createOrReplaceReferralRanksRule } from '../../services/referralRanksRule';

import { CreateOrReplaceReferralRanksRuleDto } from '../../types/dto/ReferralRanksRuleDto';

@Route('admin/referral-ranks-rule')
@Tags('referral-ranks-rule')
@Security('jwt')
export class ReferralRanksRuleController extends Controller {
  /**
   * Get ReferralRanksRules
   */
  @Get()
  public ReferralRanksRules() {
    return getReferralRanksRules();
  }

  /**
   * Create or replace ReferralRanksRules
   */
  @Post()
  public async createOrReplaceReferralRanksRule(
    @Body() createOrReplaceReferralRanksRuleDto: CreateOrReplaceReferralRanksRuleDto,
  ) {
    const rules = await createOrReplaceReferralRanksRule(createOrReplaceReferralRanksRuleDto);
    return { rules: rules };
  }
}
