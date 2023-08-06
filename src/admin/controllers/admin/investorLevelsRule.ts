import { Controller, Body, Get, Post, Route, Tags, Security } from 'tsoa';
import { getInvestorLevelsRules, createOrReplaceInvestorLevelsRule } from '../../services/investorLevelsRule';

import { CreateOrReplaceInvestorLevelsRuleDto } from '../../../db/types/interfaces/InvestorLevelsRuleDto';

@Route('admin/investor-levels-rules')
@Tags('investor-levels-rules')
@Security('jwt')
export class InvestorLevelRuleController extends Controller {
  /**
   * Get InvestorLevelRules
   */
  @Get()
  public getInvestorLevelsRules() {
    return getInvestorLevelsRules();
  }
  /**
   * Create or Replce InvestorLevelRules
   */
  @Post()
  public async createOrReplaceInvestorLevelsRule(
    @Body() createOrReplaceInvestorLevelsRuleDto: CreateOrReplaceInvestorLevelsRuleDto,
  ) {
    const rules = await createOrReplaceInvestorLevelsRule(createOrReplaceInvestorLevelsRuleDto);

    return { rules: rules };
  }
}
