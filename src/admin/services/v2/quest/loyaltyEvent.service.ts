import { getRepository, Not, Repository } from 'typeorm';

import { LoyaltyEvent } from '../../../../db/entity';
import { WrongParameterError } from '../../../errors/wrongParameterError';
import { CreateLoyaltyEventDto, UpdateLoyaltyEventDto } from '../../../types/dto/loyalty/LoyaltyEventDto';

class LoyaltyEventService {
  constructor(private readonly loyaltyEvent: Repository<LoyaltyEvent>) {}
  async createLoyaltyEvent(loyaltyEventDto: CreateLoyaltyEventDto) {
    const savedLoyaltyEvent = await this.loyaltyEvent.save(this.dataToLoyaltyEvent(loyaltyEventDto));

    if (loyaltyEventDto.status) await this.setOtherLoyaltyEventUnavailable(savedLoyaltyEvent.id);

    return savedLoyaltyEvent.id;
  }

  async updateLoyaltyEvent(id: number, loyaltyEventDto: UpdateLoyaltyEventDto) {
    const loyaltyEventRepository = this.loyaltyEvent;

    const loyaltyEvent = await loyaltyEventRepository.findOne(id);

    if (!loyaltyEvent) throw new WrongParameterError(`loyaltyEvent doesn't exist`);

    const updatedLoyaltyEvent = { ...loyaltyEvent, ...loyaltyEventDto } as LoyaltyEvent;

    await loyaltyEventRepository.save(updatedLoyaltyEvent);

    if (loyaltyEventDto.status) await this.setOtherLoyaltyEventUnavailable(id);
  }

  async deleteLoyaltyEvent(id: LoyaltyEvent['id']) {
    const loyaltyEventRepository = this.loyaltyEvent;
    const loyaltyEvent = await loyaltyEventRepository.findOne(id);

    if (!loyaltyEvent) throw new WrongParameterError(`loyaltyEvent doesn't exist`);
    if (loyaltyEvent.status) throw new WrongParameterError(`loyaltyEvent with status true can't be deleted`);

    await loyaltyEventRepository.delete(id);
  }

  getAllLoyaltyEvents() {
    return this.loyaltyEvent.find({});
  }

  private dataToLoyaltyEvent(eventDto: CreateLoyaltyEventDto) {
    const event = new LoyaltyEvent();

    event.title = eventDto.title;
    event.shortDescription = eventDto.shortDescription;
    event.description = eventDto.description;
    event.status = eventDto.status || false;

    return event;
  }

  private async setOtherLoyaltyEventUnavailable(id: LoyaltyEvent['id']) {
    await this.loyaltyEvent.update(
      {
        id: Not(id),
      },
      { status: false },
    );
  }
}

export const loyaltyEventService = new LoyaltyEventService(getRepository(LoyaltyEvent));
