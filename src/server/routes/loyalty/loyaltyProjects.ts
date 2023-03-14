import { Router } from 'express';
import { bodyValidator } from '../../../shared/helpers/bodyValidator';

import { ClaimDto } from '../../types/dto/loyalty/ClaimDto';

import { parseAuthToken } from '../../../shared/helpers/parseAuthTorn';
import {
  LoyaltyProjectFilterOptions,
  LoyaltyProjectRewards,
  LoyaltyProjectStatuses,
  LoyaltyProjectTrending,
} from '../../../shared/types/interfaces/loyalty';
import { getConfig } from '../../config';
import { getLoyaltyProjects, getLoyaltyProject } from '../../services/loyalty/loyaltyProject';
import { claimAQTokens } from '../../services/loyalty/loyaltyProjectClaim';
import { getLoyaltyProjectsScoreboard } from '../../services/loyalty/loyaltyProjectScoreboard';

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
    const { page, pageSize } = req.query as unknown as { page: number; pageSize: number };

    if (!projectLinkTitle) throw new Error('no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    const loyaltyProjectsScoreboard = await getLoyaltyProjectsScoreboard(
      projectLinkTitle,
      investorId,
      page || 1,
      pageSize || 25,
    );

    res.send(loyaltyProjectsScoreboard);
  } catch (err) {
    next(err);
  }
});

const getFilterOptions = (query) => {
  const filterOptions: LoyaltyProjectFilterOptions = {
    trending: [],
    reward: [],
    status: [],
  };
  if (query.trending) {
    const trendingOptions = (query.trending as string).split(',');
    trendingOptions.forEach((option) => {
      if (Object.values<string>(LoyaltyProjectTrending).includes(option)) {
        filterOptions.trending.push(option as LoyaltyProjectTrending);
      }
    });
  }
  if (query.reward) {
    const trendingOptions = (query.reward as string).split(',');
    trendingOptions.forEach((option) => {
      if (Object.values<string>(LoyaltyProjectRewards).includes(option)) {
        filterOptions.reward.push(option as LoyaltyProjectRewards);
      }
    });
  }
  if (query.status) {
    const trendingOptions = (query.status as string).split(',');
    trendingOptions.forEach((option) => {
      if (Object.values<string>(LoyaltyProjectStatuses).includes(option)) {
        filterOptions.status.push(option as LoyaltyProjectStatuses);
      }
    });
  }

  return filterOptions;
};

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

loyaltyProject.post('/loyalty-project/:link/claim', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    if (!projectLinkTitle) throw new Error('no link');

    const { investorId } = parseAuthToken(req.headers.authorization, APP_SECRET) as { investorId: number | undefined };
    if (!investorId) throw new Error('no investor');

    const rewards = await bodyValidator(ClaimDto, req.body);

    const claimed = await claimAQTokens(projectLinkTitle, investorId, rewards);

    res.send({ success: claimed });
  } catch (err) {
    next(err);
  }
});
