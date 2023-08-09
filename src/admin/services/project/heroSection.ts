import { getRepository } from 'typeorm';

import { HeroSection } from '../../../db/entity';
import { WrongParameterError } from '../../errors';
import { CreateHeroSectionDto, UpdateHeroSectionDto } from '../../../db/types/interfaces/HeroSectionDto';

const dataToHeroSection = (heroDto: CreateHeroSectionDto) => {
  const hero = new HeroSection();

  hero.description = heroDto.description;
  hero.image = heroDto.image;
  hero.projectId = heroDto.projectId;
  hero.status = true;
  hero.priorityNumber = heroDto.priorityNumber;

  return hero;
};

const updatePriorityHeroSections = (
  heroSections: HeroSection[],
  heroSectionIdForMoving?: number,
  newPriorityNumber?: number,
) => {
  if (heroSectionIdForMoving && newPriorityNumber) {
    const heroSectionForMoving = heroSections.find(
      (aHeroSection) => aHeroSection.id === heroSectionIdForMoving,
    ) as HeroSection;

    const indexOfHeroSectionForMoving = heroSections.indexOf(heroSectionForMoving);
    // remove record from array
    heroSections.splice(indexOfHeroSectionForMoving, 1);
    // push record to new position
    heroSections.splice(newPriorityNumber - 1, 0, heroSectionForMoving);
  }

  // update other priority numbers
  for (let index = 0; index < heroSections.length; index++) {
    heroSections[index].priorityNumber = index + 1;
  }
  return heroSections;
};

const isNewHeroSectionHasSamePriority = (
  heroSections: HeroSection[],
  newHeroSectionPriorityNumber: HeroSection['priorityNumber'],
) => {
  return !!heroSections.find((aHeroSection) => aHeroSection.priorityNumber === newHeroSectionPriorityNumber);
};

export const getHeroSections = () => {
  const heroSectionRepository = getRepository(HeroSection);

  return heroSectionRepository.find({ order: { priorityNumber: 'ASC' } });
};

export const createHeroSection = async (heroDto: CreateHeroSectionDto) => {
  const heroSectionRepository = getRepository(HeroSection);

  const heroSections = await heroSectionRepository.find({ order: { priorityNumber: 'ASC' } });

  const isHeroExist = !!heroSections.find((aHeroSection) => aHeroSection.projectId === heroDto.projectId);

  if (isHeroExist) {
    throw new WrongParameterError('HeroSection with this projectId has already existed');
  }

  const newHeroSection = dataToHeroSection(heroDto);

  if (heroSections.length === 0 && heroDto.priorityNumber !== 1)
    throw new WrongParameterError('priorityNumber value is wrong, must be 1');

  if (isNewHeroSectionHasSamePriority(heroSections, heroDto.priorityNumber)) {
    const savedHeroSection = await heroSectionRepository.save(newHeroSection);
    heroSections.push(savedHeroSection);
    const updatedHeroSections = updatePriorityHeroSections(
      heroSections,
      savedHeroSection.id,
      savedHeroSection.priorityNumber,
    );
    await heroSectionRepository.save(updatedHeroSections);
    return newHeroSection.id;
  }

  if (heroDto.priorityNumber < 1 || heroDto.priorityNumber > heroSections.length + 1)
    throw new WrongParameterError('priorityNumber value is wrong, must be subsequence');

  await heroSectionRepository.save(newHeroSection);
  return newHeroSection.id;
};

export const updateHeroSection = async (heroSectionId: number, heroDto: UpdateHeroSectionDto) => {
  const heroSectionRepository = getRepository(HeroSection);

  const heroSections = await heroSectionRepository.find({ order: { priorityNumber: 'ASC' } });

  const heroSection = heroSections.find((aHeroSection) => aHeroSection.id === heroSectionId);

  if (!heroSection) {
    throw new WrongParameterError('HeroSection with this heroSectionId does not exist');
  }

  if (heroDto.priorityNumber && (heroDto.priorityNumber < 1 || heroDto.priorityNumber > heroSections.length))
    throw new WrongParameterError('priorityNumber value is wrong, must be subsequence');

  const isPriorityNumberChanged = heroDto.priorityNumber !== heroSection.priorityNumber;

  if (!isPriorityNumberChanged) {
    const updatedHeroSection = { ...heroSection, ...heroDto } as HeroSection;
    await heroSectionRepository.save(updatedHeroSection);
    return;
  }

  const indexOfHeroSection = heroSections.indexOf(heroSection);
  heroSections[indexOfHeroSection] = { ...heroSections[indexOfHeroSection], ...heroDto } as HeroSection;
  const updatedHeroSections = updatePriorityHeroSections(
    heroSections,
    heroSectionId,
    heroSections[indexOfHeroSection].priorityNumber,
  );

  await heroSectionRepository.save(updatedHeroSections);
};

export const deleteHeroSection = async (heroSectionId: number) => {
  const heroSectionRepository = getRepository(HeroSection);

  const heroSection = await heroSectionRepository.findOne(heroSectionId);

  if (!heroSection) {
    throw new WrongParameterError('HeroSection with this heroSectionId does not exist');
  }

  await heroSectionRepository.delete({ id: heroSectionId });

  const heroSections = await heroSectionRepository.find({ order: { priorityNumber: 'ASC' } });

  const updatedHeroSections = updatePriorityHeroSections(heroSections);

  await heroSectionRepository.save(updatedHeroSections);
};
