import { Router } from 'express';

import { parseAuthToken } from '../../helpers';
import { getConfig } from '../../config';
import { getLoyaltyProjects, getLoyaltyProject, generateInvestorInfo } from '../../services/loyalty/loyaltyProject';
import { claimAQTokens } from '../../services/loyalty/loyaltyProjectClaim';
import { getLoyaltyProjectsScoreboard } from '../../services/loyalty/loyaltyProjectScoreboard';
import { getFilterOptions } from '../../helpers/routerHelpers';
import { Logger } from '../../helpers/dataDogLogger';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
const dataDogLogger = new Logger();
export const loyaltyProject = Router();

const { APP_SECRET } = getConfig();

loyaltyProject.get('/loyalty-projects', async (req, res, next) => {
  try {
    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };

    const filterOptions = getFilterOptions(req.query);
    const loyaltyProjects = await getLoyaltyProjects(investorId, filterOptions);
    dataDogLogger.info(req, { response: { loyaltyProjects } });
    res.send(loyaltyProjects);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    if (!projectLinkTitle) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no link');
    const language = req.header('language');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyProject = await getLoyaltyProject(projectLinkTitle, investorId, language);
    dataDogLogger.info(req, { response: { loyaltyProject } });
    res.send(loyaltyProject);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link/investor', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    if (!projectLinkTitle) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyProject = await generateInvestorInfo(projectLinkTitle, investorId);
    dataDogLogger.info(req, { response: { loyaltyProject } });
    res.send(loyaltyProject);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link/scoreboard', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    const { page, pageSize } = req.query as unknown as { page: number; pageSize: number };

    if (!projectLinkTitle) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyProjectsScoreboard = await getLoyaltyProjectsScoreboard(
      projectLinkTitle,
      investorId,
      page || 1,
      pageSize || 25,
    );
    dataDogLogger.info(req, { response: { loyaltyProjectsScoreboard } });
    res.send(loyaltyProjectsScoreboard);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.post('/loyalty-project/:link/claim', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    if (!projectLinkTitle) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    if (!investorId) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'no investor');

    const claimed = await claimAQTokens(projectLinkTitle, investorId);
    dataDogLogger.info(req, { response: { success: claimed } });
    res.send({ success: claimed });
  } catch (err) {
    next(err);
  }
});
