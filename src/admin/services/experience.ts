import { getRepository } from 'typeorm';
import { ExperienceLevel, ExperienceTask } from '../../db/entity';
import { createExperienceDto, createExperienceLevelDto } from '../../db/types/interfaces/ExperienceDto';

export const createExperience = async (experienceDto: createExperienceDto) => {
  const experienceRepository = getRepository(ExperienceTask);
  const experience = new ExperienceTask();
  experience.name = experienceDto.name;
  experience.points = experienceDto.points;
  experience.type = experienceDto.type;
  experience.body = experienceDto.body;

  return await experienceRepository.save(experience);
};

export const createExperienceLevel = async (experienceLevelDto: createExperienceLevelDto) => {
  const experienceLevelRepository = getRepository(ExperienceLevel);
  const experience = new ExperienceLevel();

  experience.name = experienceLevelDto.name;
  experience.pointsFrom = experienceLevelDto.pointsFrom;
  experience.pointsTo = experienceLevelDto.pointsTo;
  experience.bonusLuckyDrawPercentage = experienceLevelDto.bonusLuckyDrawPercentage;
  experience.bonusPointsPercentage = experienceLevelDto.bonusPointsPercentage;
  experience.questLimit = experienceLevelDto.questLimit;
  experience.level = experienceLevelDto.level;
  experience.benefits = experienceLevelDto.benefits;
  experience.image = experienceLevelDto.image;
  experience.nftImage = experienceLevelDto.nftImage;
  experience.linkTitle = experienceLevelDto.linkTitle;

  return await experienceLevelRepository.save(experience);
};
