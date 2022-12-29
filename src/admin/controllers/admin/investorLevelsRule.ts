import { Controller, Body, Get, Post, Route, Tags, Security } from 'tsoa';
import { getLInvestorLevelsRules, createOrReplaceLInvestorLevelsRule } from '../../services/investorLevelsRule';

import { CreateOrReplaceInvestorLevelsRuleDto } from '../../types/dto/InvestorLevelsRuleDto';

@Route('admin/investor-levels-rules')
@Tags('investor-levels-rules')
@Security('jwt')
export class InvestorLevelRuleController extends Controller {
  /**
   * Get InvestorLevelRules
   */
  @Get()
  public getInvestorLevelsRules() {
    return getLInvestorLevelsRules();
  }
  /**
   * Create or Replce InvestorLevelRules
   */
  @Post()
  public async createOrReplaceInvestorLevelsRule(
    @Body() createOrReplaceInvestorLevelsRuleDto: CreateOrReplaceInvestorLevelsRuleDto,
  ) {
    const rules = await createOrReplaceLInvestorLevelsRule(createOrReplaceInvestorLevelsRuleDto);

    return { rules: rules };
  }
}
