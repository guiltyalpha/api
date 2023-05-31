import { Router } from 'express';

import { ClaimDto } from '../../types/dto/loyalty/ClaimDto';

import { parseAuthToken, bodyValidator } from '../../helpers';
import { getConfig } from '../../config';
import { getLoyaltyProjects, getLoyaltyProject } from '../../services/loyalty/loyaltyProject';
import { claimAQTokens } from '../../services/loyalty/loyaltyProjectClaim';
import { getLoyaltyProjectsScoreboard } from '../../services/loyalty/loyaltyProjectScoreboard';
import { getFilterOptions } from '../../helpers/routerHelpers';
import { Logger } from '../../helpers/dataDogLogger';
const dataDogLogger = new Logger();
export const loyaltyProject = Router();

const { APP_SECRET } = getConfig();

loyaltyProject.get('/loyalty-projects', async (req, res, next) => {
  try {
    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };

    const stringPage = req.query.page;
    const page = isNaN(Number(stringPage)) || Number(stringPage) < 1 ? 1 : Number(req.query.page);
    const filterOptions = getFilterOptions(req.query);
    const loyaltyProjects = await getLoyaltyProjects(
      investorId,
      filterOptions,
      page,
      req.query.search ? String(req.query.search) : undefined,
    );
    dataDogLogger.info(req, { loyaltyProjects });
    res.send(loyaltyProjects);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    const language = req.header('language');
    const full = req.query.full === 'true';
    if (!projectLinkTitle) throw new Error('no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyProject = await getLoyaltyProject(projectLinkTitle, investorId, language, full);
    dataDogLogger.info(req, { loyaltyProject });
    res.send(loyaltyProject);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link/scoreboard', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    const { page, pageSize } = req.query as unknown as { page: number; pageSize: number };

    if (!projectLinkTitle) throw new Error('no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyProjectsScoreboard = await getLoyaltyProjectsScoreboard(
      projectLinkTitle,
      investorId,
      page || 1,
      pageSize || 25,
    );
    dataDogLogger.info(req, { loyaltyProjectsScoreboard });
    res.send(loyaltyProjectsScoreboard);
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});

loyaltyProject.post('/loyalty-project/:link/claim', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    if (!projectLinkTitle) throw new Error('no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    if (!investorId) throw new Error('no investor');

    const rewards = await bodyValidator(ClaimDto, req.body);

    const claimed = await claimAQTokens(projectLinkTitle, investorId, rewards);
    dataDogLogger.info(req, { success: claimed });
    res.send({ success: claimed });
  } catch (err) {
    dataDogLogger.error(req, { err });
    next(err);
  }
});
