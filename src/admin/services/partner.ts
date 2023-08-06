import { UpdatePartnerDto } from '../../db/types/interfaces/PartnerDto';
import { getRepository } from 'typeorm';
import { Partner } from '../../db/entity/Partner';
import { WrongParameterError } from '../errors';
import { CreatePartnerDto } from '../../db/types/interfaces/PartnerDto';

const dataToPartner = (partnerDto: CreatePartnerDto) => {
  const partner = new Partner();

  partner.title = partnerDto.title;
  partner.description = partnerDto.description;
  partner.image = partnerDto.image;
  partner.link = partnerDto.link;
  partner.status = partnerDto.status || true;
  partner.priorityNumber = partnerDto.priorityNumber;

  return partner;
};

const isNewPartnerHasSamePriority = (partners: Partner[], newPartnerPriorityNumber: Partner['priorityNumber']) => {
  return !!partners.find((aPartner) => aPartner.priorityNumber === newPartnerPriorityNumber);
};

const updatePriorityPartners = (partners: Partner[], hpartnerIdForMoving?: number, newPriorityNumber?: number) => {
  if (hpartnerIdForMoving && newPriorityNumber) {
    const partnerForMoving = partners.find((aPartner) => aPartner.id === hpartnerIdForMoving) as Partner;

    const indexOfHeroSectionForMoving = partners.indexOf(partnerForMoving);
    // remove record from array
    partners.splice(indexOfHeroSectionForMoving, 1);
    // push record to new position
    partners.splice(newPriorityNumber - 1, 0, partnerForMoving);
  }

  // update other priority numbers
  for (let index = 0; index < partners.length; index++) {
    partners[index].priorityNumber = index + 1;
  }
  return partners;
};

export const createPartner = async (partnerDto: CreatePartnerDto) => {
  const partnerRepository = getRepository(Partner);
  const newPartner = dataToPartner(partnerDto);

  const allPartners = await getAllPartners();

  if (allPartners.length === 0 && partnerDto.priorityNumber !== 1)
    throw new WrongParameterError('priorityNumber value is wrong, must be 1');

  if (isNewPartnerHasSamePriority(allPartners, partnerDto.priorityNumber)) {
    const savedPartner = await partnerRepository.save(newPartner);
    allPartners.push(savedPartner);
    const updatedPartners = updatePriorityPartners(allPartners, savedPartner.id, savedPartner.priorityNumber);
    await partnerRepository.save(updatedPartners);
    return newPartner.id;
  }

  if (partnerDto.priorityNumber < 1 || partnerDto.priorityNumber > allPartners.length + 1)
    throw new WrongParameterError('priorityNumber value is wrong, must be subsequence');

  await partnerRepository.save(newPartner);
  return newPartner.id;
};

export const updatePartner = async (partnerId: number, partnerDto: UpdatePartnerDto) => {
  const partnerRepository = getRepository(Partner);
  const allPartners = await getAllPartners();

  const partner = allPartners.find((aPartner) => aPartner.id === partnerId);

  if (!partner) {
    throw new WrongParameterError('Partner with this partnerId does not exist');
  }

  if (partnerDto.priorityNumber && (partnerDto.priorityNumber < 1 || partnerDto.priorityNumber > allPartners.length))
    throw new WrongParameterError('priorityNumber value is wrong, must be subsequence');

  const isPriorityNumberChanged = partnerDto.priorityNumber !== partner.priorityNumber;

  if (!isPriorityNumberChanged) {
    const updatedPartner = { ...partner, ...partnerDto } as Partner;
    await partnerRepository.save(updatedPartner);
    return;
  }

  const indexOfPartner = allPartners.indexOf(partner);
  allPartners[indexOfPartner] = { ...allPartners[indexOfPartner], ...partnerDto } as Partner;
  const updatedAllPartners = updatePriorityPartners(allPartners, partnerId, allPartners[indexOfPartner].priorityNumber);

  await partnerRepository.save(updatedAllPartners);
};

export const deletePartner = async (partnerId: number) => {
  const partnerRepository = getRepository(Partner);

  const partner = await partnerRepository.findOne(partnerId);
  if (!partner) {
    throw new WrongParameterError('Partner with this partnerId does not exist');
  }
  await partnerRepository.delete(partnerId);

  const allPartners = await getAllPartners();

  const updatedAllPartners = updatePriorityPartners(allPartners);

  await partnerRepository.save(updatedAllPartners);
};

export const getAllPartners = () => {
  const partnerRepository = getRepository(Partner);
  return partnerRepository.find({ order: { priorityNumber: 'ASC' } });
};
