import { investorModel } from '../../db/models';

export const cleanInvestorsGamesSessions = async () => {
  const investors = await investorModel.getInvestorsWithGamesSessions();

  const dayInMilliseconds = 24 * 60 * 60 * 1000;
  const now = new Date().getTime();

  for (const investor of investors) {
    const newGamesSessions = investor.gamesSessions.filter((item) => item.creationTime + dayInMilliseconds > now);

    await investorModel.setGamesSessions(newGamesSessions, investor.id);
  }
};
