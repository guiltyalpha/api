import { Router } from 'express';
import { bodyValidator } from '../../../shared/helpers/bodyValidator';

import { parseAuthToken } from '../../../shared/helpers/parseAuthTorn';
import { getConfig } from '../../config';
import { getLoyaltyProjects, getLoyaltyProject } from '../../services/loyalty/loyaltyProject';
import { getLoyaltyProjectsScoreboard } from '../../services/loyalty/loyaltyProjectScoreboard';
import { LoyaltyProjectFilterOptionsDto } from '../../types/dto/loyalty/LoyaltyProjectFilterOptionsDto';

export const loyaltyProject = Router();

const { APP_SECRET } = getConfig();

loyaltyProject.get('/loyalty-projects', async (req, res, next) => {
  try {
    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const filterOptions = await bodyValidator(LoyaltyProjectFilterOptionsDto, req.query);

    const paginationStartIndex = isNaN(Number(req.query.paginationIndex)) ? 0 : Number(req.query.paginationIndex);

    const loyaltyProjects = await getLoyaltyProjects(investorId, filterOptions, paginationStartIndex);
    res.send(loyaltyProjects);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    const language = req.header('language');
    if (!projectLinkTitle) throw new Error('no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyProject = await getLoyaltyProject(projectLinkTitle, investorId, language);

    res.send(loyaltyProject);
  } catch (err) {
    next(err);
  }
});

loyaltyProject.get('/loyalty-project/:link/scoreboard', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;

    if (!projectLinkTitle) throw new Error('no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyProjectsScoreboard = await getLoyaltyProjectsScoreboard(projectLinkTitle, investorId);

    res.send(loyaltyProjectsScoreboard);
  } catch (err) {
    next(err);
  }
});
