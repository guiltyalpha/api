import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';
import {
  createLoyaltyEvent,
  deleteLoyaltyEvent,
  getAllLoyaltyEvents,
  updateLoyaltyEvent,
} from '../../../services/loyalty/loyaltyEvent';
import { CreateLoyaltyEventDto, UpdateLoyaltyEventDto } from '../../../../db/types/interfaces/loyalty/LoyaltyEventDto';

@Route('admin/loyalty-event')
@Tags('loyalty-event')
@Security('jwt')
export class LoyaltyEventsController extends Controller {
  /**
   * Get all loyalty events
   */
  @Get()
  public getLoyaltyEvents() {
    return getAllLoyaltyEvents();
  }

  /**
   * Create new loyalty event
   */
  @Post()
  public async createLoyaltyEvent(@Body() createEventDto: CreateLoyaltyEventDto) {
    const eventId = await createLoyaltyEvent(createEventDto);
    return { id: eventId };
  }

  /**
   * Update loyalty event by loyaltyEventId
   */
  @Put('{loyaltyEventId}')
  public async updateLoyaltyEvent(@Path() loyaltyEventId: number, @Body() updateEventDto: UpdateLoyaltyEventDto) {
    await updateLoyaltyEvent(loyaltyEventId, updateEventDto);

    return { success: true };
  }

  /**
   * Delete loyalty event by loyaltyEventId
   */
  @Delete('{loyaltyEventId}')
  public async deleteLoyaltyEvent(@Path() loyaltyEventId: number) {
    await deleteLoyaltyEvent(loyaltyEventId);

    return { success: true };
  }
}
