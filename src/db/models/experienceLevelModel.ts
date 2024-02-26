import { ObjectLiteral, FindConditions, getRepository } from 'typeorm';
import { ExperienceLevel, LoyaltyProject } from '../entity';
import { BaseRepositoryService } from './BaseRepository';

export class ExperienceLevelModel extends BaseRepositoryService<ExperienceLevel> {
  constructor() {
    super(ExperienceLevel);
  }

  async getOneByParams(
    criteria: string | ObjectLiteral | FindConditions<LoyaltyProject> | FindConditions<LoyaltyProject>[],
  ) {
    return await getRepository(ExperienceLevel).findOne({
      where: criteria,
    });
  }

  async getFirstLevel() {
    return await getRepository(ExperienceLevel).findOne({
      order: {
        pointsFrom: 'ASC',
      },
    });
  }

  async findCurrentLevelByPoints(points: number): Promise<ExperienceLevel | undefined> {
    const experieceLevels = await getRepository(ExperienceLevel).find({});
    for (const experieceLevel of experieceLevels) {
      if (experieceLevel.pointsFrom <= points && points <= experieceLevel.pointsTo) {
        return experieceLevel;
      }
    }

    if (experieceLevels[experieceLevels.length] && experieceLevels[experieceLevels.length].pointsTo < points) {
      return experieceLevels[experieceLevels.length];
    }

    return undefined;
  }
}

export const experienceLevelModel = new ExperienceLevelModel();
