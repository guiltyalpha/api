import { loyaltyProject } from './../../../server/routes/loyalty/loyaltyProjects';
import { getRepository, In } from 'typeorm';

import { Suggestion, LoyaltyProjectProgress } from '../../../db/entity';
import { SuggestionStatus } from '../../../shared/interfaces/loyalty';
import { WrongParameterError } from '../../errors';
import { ChangeStatusSuggestionDto } from '../../types/dto/loyalty/LoyaltySuggestionDto';
import { MultipleSuggestionLoyaltyTaskBody } from '../../../shared/interfaces/loyalty/tasks';
import { convertToCSV } from '../../../shared/helpers/objectToCsv';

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
      project: aSuggestion.loyaltyTask.loyaltyProject.projectName,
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

  const loyaltyProjectProgressList = [] as LoyaltyProjectProgress[];

  confirmedSuggestions.forEach((aConformedSuggestion) => {
    const loyaltyTaskBody = aConformedSuggestion.loyaltyTask.body as MultipleSuggestionLoyaltyTaskBody;

    let progressInList = loyaltyProjectProgressList.find(
      (progress) => progress.id === aConformedSuggestion.loyaltyProjectProgressId,
    );

    if (!progressInList) {
      progressInList = aConformedSuggestion.loyaltyProjectProgress;
      progressInList.earnedPoints += loyaltyTaskBody.pointsPerConfirmed;
      loyaltyProjectProgressList.push(progressInList);
      return;
    }

    progressInList.earnedPoints += loyaltyTaskBody.pointsPerConfirmed;
  });

  await getRepository(LoyaltyProjectProgress).save(loyaltyProjectProgressList);
};
