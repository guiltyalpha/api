import axios from 'axios';
import { loyaltyProjectModel } from '../../db/models';
import { getConfig } from '../config';
import { TaskProgress } from '../../db/entity';
import { TaskProgressModel, taskProgressModel } from '../../db/models/taskProgressModel';
const config = getConfig();

export const getQuestAnalytics = async (questLinkTitle: string, investorId: number) => {
  const quest = await loyaltyProjectModel.getByLinkTitle(questLinkTitle);
  const countryVisits = await axios.get(
    `${config.ANALYTICS_DOMAIN}/events/countries?page_path=/quest/${questLinkTitle}`,
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    },
  );

  const visitsCountByInvestor = await axios.get(
    `${config.ANALYTICS_DOMAIN}/events/visits?page_path=/quest/${questLinkTitle}&investor_id=${investorId}`,
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    },
  );

  const participants = await taskProgressModel.getCountOfParticipantsByQuestId(quest.id);

  return {
    linkTitle: quest.linkTitle,
    title: quest.title,
    partnerProjects: [], // { title: string; linkTitle: string } []
    visits: visitsCountByInvestor,
    participants, // number; - get count of task progresses with unique investorId
    geography: countryVisits, // - get from analytics api
  };
};
