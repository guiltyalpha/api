import { getRepository, In } from 'typeorm';
import { DateTime } from 'luxon';

import { LoyaltyProject, Investor } from '../../db/entity';

import { LoyaltyProjectStatisticsDto, LoyaltyProjectsStatisticsDto } from '../types/dto/LoyaltyProjectsStatisticsDto';

export const getLoyaltyProjectsStatistics = async (): Promise<LoyaltyProjectStatisticsDto> => {
  const loyaltyProjects = await getRepository(LoyaltyProject).find({
    relations: ['loyaltyProjectProgresses'],
  });

  const loyaltyProject: LoyaltyProjectsStatisticsDto = {
    'Progects onboarded': 0,
    'AlphaLoyalty members (total)': 0,
    'AlphaLoyalty (new members)': 0,
    'AlphaLoyalty (returning members)': 0,
    'Tasks completed total': 0,
    'Tasks completed (new members)': 0,
    'Tasks completed (returning members)': 0,
    'Points earned (total)': 0,
    'Points earned (new members)': 0,
    'Points earned (returning members)': 0,

    'DailyActiveUsers (AlphaLoyalty)': 0,
    'WeeklyActiveUsers (AlphaLoyalty)': 0,
    'MonthlyActiveUsers (AlphaLoyalty)': 0,
  };

  loyaltyProject['Progects onboarded'] = loyaltyProjects.length;

  for (const loyaltyProject of loyaltyProjects) {
    const loyaltyProjectStatistics = await loyaltyProjectStatisticsGenerate(loyaltyProject);

    loyaltyProject['AlphaLoyalty members (total)'] += loyaltyProjectStatistics['AlphaLoyalty members (total)'];
    loyaltyProject['AlphaLoyalty (new members)'] += loyaltyProjectStatistics['AlphaLoyalty (new members)'];
    loyaltyProject['AlphaLoyalty (returning members)'] += loyaltyProjectStatistics['AlphaLoyalty (returning members)'];
    loyaltyProject['Tasks completed total'] += loyaltyProjectStatistics['Tasks completed total'];
    loyaltyProject['Tasks completed (new members)'] += loyaltyProjectStatistics['Tasks completed (new members)'];
    loyaltyProject['Tasks completed (returning members)'] +=
      loyaltyProjectStatistics['Tasks completed (returning members)'];
    loyaltyProject['Points earned (total)'] += loyaltyProjectStatistics['Points earned (total)'];
    loyaltyProject['Points earned (new members)'] += loyaltyProjectStatistics['Points earned (new members)'];
    loyaltyProject['Points earned (returning members)'] +=
      loyaltyProjectStatistics['Points earned (returning members)'];
  }
  return loyaltyProject;
};

export const getLoyaltyProjectStatistics = async (
  linkTitle: LoyaltyProject['linkTitle'],
): Promise<LoyaltyProjectStatisticsDto | null> => {
  try {
    const loyaltyProject = await getRepository(LoyaltyProject).findOneOrFail({
      where: { linkTitle },
      relations: ['loyaltyProjectProgresses'],
    });

    const response = await loyaltyProjectStatisticsGenerate(loyaltyProject);

    return response;
  } catch (e) {
    console.log(e.message);
    return null;
  }
};

const loyaltyProjectStatisticsGenerate = async (
  loyaltyProject: LoyaltyProject,
): Promise<LoyaltyProjectStatisticsDto> => {
  const loyaltyProjectData: LoyaltyProjectStatisticsDto = {
    'AlphaLoyalty members (total)': 0,
    'AlphaLoyalty (new members)': 0,
    'AlphaLoyalty (returning members)': 0,
    'Tasks completed total': 0,
    'Tasks completed (new members)': 0,
    'Tasks completed (returning members)': 0,
    'Points earned (total)': 0,
    'Points earned (new members)': 0,
    'Points earned (returning members)': 0,

    'DailyActiveUsers (AlphaLoyalty)': 0,
    'WeeklyActiveUsers (AlphaLoyalty)': 0,
    'MonthlyActiveUsers (AlphaLoyalty)': 0,
  };

  const investorIds = [
    ...new Set(
      loyaltyProject.loyaltyProjectProgresses.map((pr) => {
        return pr.investorId;
      }),
    ),
  ];

  const investors = await getRepository(Investor).find({
    where: { id: In(investorIds) },
    relations: ['loyaltyProjectProgresses'],
  });

  loyaltyProjectData['AlphaLoyalty members (total)'] = investors.length;

  investors.forEach((investor) => {
    const curentProgectLPP = investor.loyaltyProjectProgresses.find(
      (lpp) => lpp.loyaltyProjectId === loyaltyProject.id,
    );
    if (investor.loyaltyProjectProgresses.length === 1) {
      loyaltyProjectData['AlphaLoyalty (new members)'] += 1;
      if (curentProgectLPP) {
        loyaltyProjectData['Tasks completed (new members)'] += curentProgectLPP.completedLoyaltyTasks.length;
        loyaltyProjectData['Points earned (new members)'] += curentProgectLPP.earnedPoints;
      }
    } else {
      loyaltyProjectData['AlphaLoyalty (returning members)'] += 1;
      if (curentProgectLPP) {
        loyaltyProjectData['Tasks completed (returning members)'] += curentProgectLPP.completedLoyaltyTasks.length;
        loyaltyProjectData['Points earned (returning members)'] += curentProgectLPP.earnedPoints;
      }
    }
  });
  loyaltyProjectData['Tasks completed total'] =
    loyaltyProjectData['Tasks completed (returning members)'] + loyaltyProjectData['Tasks completed (new members)'];

  loyaltyProjectData['Points earned (total)'] =
    loyaltyProjectData['Points earned (returning members)'] + loyaltyProjectData['Points earned (new members)'];

  return loyaltyProjectData;
};

const generateDatesPeriods = async () => {
  const now = DateTime.now();
  const dayAgo = now.minus({ day: now.c.day }).startOf('day').toISO();
  const weekAgo = now.minus({ day: now.c.day }).startOf('week').toISO();
  const monthAgo = now.minus({ day: now.c.day }).startOf('month').toISO();
  const nowISO = now.toISO();
  const a = {
    dayRange: { start: nowISO, end: dayAgo },
    weekRange: { start: nowISO, end: weekAgo },
    monthRange: { start: nowISO, end: monthAgo },
  };
};
