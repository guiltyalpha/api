import { TaskProgress } from '../../../db/entity';
import { WrongParameterError } from '../../errors';
import { ChangeStatusSuggestionDto } from '../../types/dto/loyalty/LoyaltySuggestionDto';
import { SuggestionStatus } from '../../types/interfaces/loyalty';
import { convertToCSV } from '../../helpers';
import { taskProgressModel } from '../../../db/models';
import { SuggestionTaskProgressBody } from '../../../db/types/interfaces/taskProgress/suggestion.types';

export const getLoyaltySuggestions = async () => {
  const suggestions = await taskProgressModel.getSuggestionsByStatus(SuggestionStatus.OnReview);

  const responseSuggestions = suggestions.map((aSuggestion) => {
    const jsonBody = aSuggestion.json as SuggestionTaskProgressBody;

    return {
      id: aSuggestion.id,
      wallet: aSuggestion.investor.walletUser?.address,
      project: aSuggestion.loyaltyTask.loyaltyProject.projectName,
      email: jsonBody.email,
      description: jsonBody.description,
      status: jsonBody.status,
      createdAt: aSuggestion.createdDate,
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

  const suggestions = await taskProgressModel.getSuggestionsByStatusAndIds(SuggestionStatus.OnReview, ids);

  const updatedSuggestions: TaskProgress[] = suggestions.map((anSuggestion) => {
    return {
      ...anSuggestion,
      json: {
        ...anSuggestion.json,
        status: changeStatusDto.confirmed?.includes(anSuggestion.id)
          ? SuggestionStatus.Confirmed
          : SuggestionStatus.Rejected,
      },
    };
  });

  await taskProgressModel.save(updatedSuggestions);
};
