import { getRepository, In } from 'typeorm';
import { DateTime } from 'luxon';

import { QuestProject, Investor, QuestProgress, QuestProjectProgress } from '../../db/entity';

import {
  LoyaltyProjectStatisticsDto,
  LoyaltyProjectsStatisticsDto,
  LoyaltyProjectStatisticsFullDto,
} from '../types/dto/LoyaltyProjectsStatisticsDto';

export const getLoyaltyProjectsStatistics = async (): Promise<LoyaltyProjectsStatisticsDto> => {
  const loyaltyProjects = await getRepository(QuestProject).find({});

  const investors = await getRepository(Investor).find({
    relations: ['loyaltyProjectProgresses'],
  });

  const loyaltyProjectsStatistics = await loyaltyProjectStatisticsGenerate(investors);
  const loyaltyProjectsStatisticsFull: LoyaltyProjectsStatisticsDto = {
    'AlphaLoyalty members (total)': loyaltyProjectsStatistics['AlphaLoyalty members (total)'],
    'AlphaLoyalty (new members)': loyaltyProjectsStatistics['AlphaLoyalty (new members)'],
    'AlphaLoyalty (returning members)': loyaltyProjectsStatistics['AlphaLoyalty (returning members)'],
    'Tasks completed total': loyaltyProjectsStatistics['Tasks completed total'],
    'Tasks completed (new members)': loyaltyProjectsStatistics['Tasks completed (new members)'],
    'Tasks completed (returning members)': loyaltyProjectsStatistics['Tasks completed (returning members)'],
    'Points earned (total)': loyaltyProjectsStatistics['Points earned (total)'],
    'Points earned (new members)': loyaltyProjectsStatistics['Points earned (new members)'],
    'Points earned (returning members)': loyaltyProjectsStatistics['Points earned (returning members)'],
    'DailyActiveUsers (AlphaLoyalty)': 0,
    'WeeklyActiveUsers (AlphaLoyalty)': 0,
    'MonthlyActiveUsers (AlphaLoyalty)': 0,
    'Progects onboarded': loyaltyProjects.length,
  };

  const activityPeriods = generateDatesPeriods();
  investors.forEach((investor) => {
    investor.loyaltyProjectProgresses.forEach((progress) => {
      const activity = checkActivity(progress, activityPeriods);
      if (activity.todayRange && activity.prevDayRange) {
        loyaltyProjectsStatisticsFull['DailyActiveUsers (AlphaLoyalty)'] += 1;
      }
      if (activity.thisWeekRange && activity.prevWeekRange) {
        loyaltyProjectsStatisticsFull['WeeklyActiveUsers (AlphaLoyalty)'] += 1;
      }
      if (activity.thisMonthRange && activity.prevMonthRange) {
        loyaltyProjectsStatisticsFull['MonthlyActiveUsers (AlphaLoyalty)'] += 1;
      }
    });
  });
  return loyaltyProjectsStatisticsFull;
};

export const getLoyaltyProjectStatistics = async (
  linkTitle: QuestProject['linkTitle'],
): Promise<LoyaltyProjectStatisticsFullDto | null> => {
  try {
    const loyaltyProject = await getRepository(QuestProject).findOneOrFail({
      where: { linkTitle },
      relations: ['loyaltyProjectProgresses'],
    });

    const questProjectProgresses: number[] = [];
    loyaltyProject.tasks?.forEach((task) =>
      task.questProjectProgresses.forEach((item) => {
        questProjectProgresses.push(item.userId);
      }),
    );

    const investorIds = [...new Set(questProjectProgresses)];

    const investors = await getRepository(Investor).find({
      where: { id: In(investorIds) },
      relations: ['loyaltyProjectProgresses'],
    });

    const response = loyaltyProjectStatisticsGenerate(investors, loyaltyProject.id);
    const activityPeriods = generateDatesPeriods();
    response['DailyActiveUsers (AlphaLoyalty)'] = 0;
    response['WeeklyActiveUsers (AlphaLoyalty)'] = 0;
    response['MonthlyActiveUsers (AlphaLoyalty)'] = 0;
    loyaltyProject.tasks?.forEach((task) => {
      task.questProjectProgresses.forEach((progress) => {
        const activity = checkActivity(progress, activityPeriods);
        if (activity.todayRange && activity.prevDayRange) {
          response['DailyActiveUsers (AlphaLoyalty)'] += 1;
        }
        if (activity.thisWeekRange && activity.prevWeekRange) {
          response['WeeklyActiveUsers (AlphaLoyalty)'] += 1;
        }
        if (activity.thisMonthRange && activity.prevMonthRange) {
          response['MonthlyActiveUsers (AlphaLoyalty)'] += 1;
        }
      });
    });

    return response;
  } catch (e) {
    console.log(e.message);
    return null;
  }
};

const loyaltyProjectStatisticsGenerate = (
  investors: Investor[],
  loyaltyProjectId?: QuestProject['id'],
): LoyaltyProjectStatisticsDto => {
  const loyaltyProjecstData: LoyaltyProjectStatisticsDto = {
    'AlphaLoyalty members (total)': 0,
    'AlphaLoyalty (new members)': 0,
    'AlphaLoyalty (returning members)': 0,
    'Tasks completed total': 0,
    'Tasks completed (new members)': 0,
    'Tasks completed (returning members)': 0,
    'Points earned (total)': 0,
    'Points earned (new members)': 0,
    'Points earned (returning members)': 0,
  };

  loyaltyProjecstData['AlphaLoyalty members (total)'] = investors.length;

  investors.forEach((investor) => {
    if (loyaltyProjectId) {
      const curentProgectLPP = investor.loyaltyProjectProgresses.find((lpp) => lpp.questId === loyaltyProjectId);
      const completedTasks = getCompletedTasks(investor.loyaltyProjectProgresses);

      if (curentProgectLPP) {
        if (investor.loyaltyProjectProgresses.length === 1) {
          loyaltyProjecstData['AlphaLoyalty (new members)'] += 1;
          loyaltyProjecstData['Tasks completed (new members)'] += completedTasks.length;
          loyaltyProjecstData['Points earned (new members)'] += curentProgectLPP.earnedPoints;
        } else if (investor.loyaltyProjectProgresses.length > 1) {
          loyaltyProjecstData['AlphaLoyalty (returning members)'] += 1;
          loyaltyProjecstData['Tasks completed (returning members)'] += completedTasks.length;
          loyaltyProjecstData['Points earned (returning members)'] += curentProgectLPP.earnedPoints;
        }
      }
    } else {
      if (investor.loyaltyProjectProgresses.length === 1) {
        loyaltyProjecstData['AlphaLoyalty (new members)'] += 1;
      } else if (investor.loyaltyProjectProgresses.length > 1) {
        loyaltyProjecstData['AlphaLoyalty (returning members)'] += 1;
      }
      investor.loyaltyProjectProgresses.forEach((lpp) => {
        if (investor.loyaltyProjectProgresses.length === 1) {
          loyaltyProjecstData['Points earned (new members)'] += lpp.earnedPoints;
        } else if (investor.loyaltyProjectProgresses.length > 1) {
          loyaltyProjecstData['Points earned (returning members)'] += lpp.earnedPoints;
        }
      });

      if (investor.loyaltyProjectProgresses.length === 1) {
        loyaltyProjecstData['Tasks completed (new members)'] += getCompletedTasks(
          investor.loyaltyProjectProgresses,
        ).length;
      } else if (investor.loyaltyProjectProgresses.length > 1) {
        loyaltyProjecstData['Tasks completed (returning members)'] += getCompletedTasks(
          investor.loyaltyProjectProgresses,
        ).length;
      }
    }
  });

  loyaltyProjecstData['Tasks completed total'] =
    loyaltyProjecstData['Tasks completed (returning members)'] + loyaltyProjecstData['Tasks completed (new members)'];

  loyaltyProjecstData['Points earned (total)'] =
    loyaltyProjecstData['Points earned (returning members)'] + loyaltyProjecstData['Points earned (new members)'];

  return loyaltyProjecstData;
};
const checkActivity = (progress: QuestProgress | QuestProjectProgress, periods) => {
  const activity = {
    todayRange: false,
    prevDayRange: false,
    thisWeekRange: false,
    prevWeekRange: false,
    thisMonthRange: false,
    prevMonthRange: false,
  };
  const completedAtDate = DateTime.fromISO(progress);

  if (completedAtDate > periods.dayli.start[0] && completedAtDate < periods.dayli.start[1]) {
    activity.prevDayRange = true;
  }

  if (periods.weekly.start[0] < completedAtDate && completedAtDate < periods.weekly.start[1]) {
    activity.prevWeekRange = true;
  }

  if (periods.monthly.start[0] < completedAtDate && completedAtDate < periods.monthly.start[1]) {
    activity.prevMonthRange = true;
  }

  if (completedAtDate > periods.dayli.end[0] && completedAtDate < periods.dayli.end[1]) {
    activity.todayRange = true;
    activity.thisWeekRange = true;
    activity.thisMonthRange = true;
  } else if (periods.weekly.end[0] < completedAtDate && completedAtDate < periods.weekly.end[1]) {
    activity.thisWeekRange = true;
    activity.thisMonthRange = true;
  } else if (periods.monthly.end[0] < completedAtDate && completedAtDate < periods.monthly.end[1]) {
    activity.thisMonthRange = true;
  }
  console.log(activity);
  return activity;
};

const generateDatesPeriods = () => {
  const now = DateTime.now();

  const todayRange = [now.startOf('day'), now];
  const prevDayRange = [todayRange[0].minus({ day: 1 }), todayRange[0]];

  const thisWeekRange = [now.startOf('week'), now];
  const prevWeekRange = [thisWeekRange[0].minus({ week: 1 }), thisWeekRange[0]];

  const thisMonthRange = [now.startOf('month'), now];
  const prevMonthRange = [thisMonthRange[0].minus({ month: 1 }), thisMonthRange[0]];

  return {
    dayli: { end: todayRange, start: prevDayRange },
    weekly: { end: thisWeekRange, start: prevWeekRange },
    monthly: { end: prevMonthRange, start: thisMonthRange },
  };
};

const getCompletedTasks = (qpps: QuestProjectProgress[]) => qpps.filter((qpp) => !!qpp.completedAt);
