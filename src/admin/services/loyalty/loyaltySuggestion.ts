import { getRepository, In } from 'typeorm';

import { Suggestion, QuestProjectProgress } from '../../../db/entity';
import { WrongParameterError } from '../../errors';
import { ChangeStatusSuggestionDto } from '../../types/dto/loyalty/LoyaltySuggestionDto';
import { SuggestionStatus } from '../../types/interfaces/loyalty';
import { MultipleSuggestionLoyaltyTaskBody } from '../../types/interfaces/loyalty/tasks';
import { convertToCSV } from '../../helpers';

export const getLoyaltySuggestions = async () => {
  const whereOptions = {
    status: SuggestionStatus.OnReview,
  } as any;

  const suggestions = await getRepository(Suggestion).find({
    where: whereOptions,
    relations: ['investor', 'loyaltyTask', 'loyaltyTask.loyaltyProject'],
  });
  const responseSuggestions = suggestions.map((aSuggestion) => {
    return {
      id: aSuggestion.id,
      wallet: aSuggestion.investor.wallet,
      project: aSuggestion.loyaltyTask.project.projectName,
      email: aSuggestion.email,
      description: aSuggestion.description,
      status: aSuggestion.status,
      createdAt: aSuggestion.createdAt,
    };
  });
  return convertToCSV(responseSuggestions);
};

export const setStatusLoyaltySuggestion = async (changeStatusDto: ChangeStatusSuggestionDto) => {
  const ids: number[] = [];
  if (changeStatusDto.confirmed && changeStatusDto.rejected) {
    let isUnique = true;
    changeStatusDto.confirmed.forEach((id) => {
      if (changeStatusDto.rejected?.includes(id)) isUnique = false;
    });
    if (!isUnique) throw new WrongParameterError(`suggestion id from confirmed list can't be in the rejected list`);
  }
  if (changeStatusDto.confirmed) ids.push(...changeStatusDto.confirmed);
  if (changeStatusDto.rejected) ids.push(...changeStatusDto.rejected);

  const suggestions = await getRepository(Suggestion).find({
    where: {
      id: In(ids),
      status: SuggestionStatus.OnReview,
    },
    relations: ['loyaltyProjectProgress', 'loyaltyTask'],
  });

  const updatedSuggestions = suggestions.map((anSuggestion) => {
    return {
      ...anSuggestion,
      status: changeStatusDto.confirmed?.includes(anSuggestion.id)
        ? SuggestionStatus.Confirmed
        : SuggestionStatus.Rejected,
    };
  });

  await getRepository(Suggestion).save(updatedSuggestions);

  const confirmedSuggestions = updatedSuggestions.filter((anSuggestion) =>
    changeStatusDto.confirmed?.includes(anSuggestion.id),
  );

  const loyaltyProjectProgressList = [] as QuestProjectProgress[];

  // confirmedSuggestions.forEach((aConformedSuggestion) => {
  //   const loyaltyTaskBody = aConformedSuggestion.loyaltyTask.body as MultipleSuggestionLoyaltyTaskBody; //TODO REFACTOR
  //
  //   let progressInList = loyaltyProjectProgressList.find(
  //     (progress) => progress.id === aConformedSuggestion.loyaltyProjectProgressId,
  //   );
  //
  //   if (!progressInList) {
  //     progressInList = aConformedSuggestion.loyaltyProjectProgress;
  //     progressInList.earnedPoints += loyaltyTaskBody.pointsPerConfirmed;
  //     loyaltyProjectProgressList.push(progressInList);
  //     return;
  //   }
  //
  //   progressInList.earnedPoints += loyaltyTaskBody.pointsPerConfirmed;
  // });

  await getRepository(QuestProjectProgress).save(loyaltyProjectProgressList);
};
