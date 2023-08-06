import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';
import { createEvent, deleteEvent, getAllEvents, updateEvent } from '../../services/event';
import { CreateEventDto, UpdateEventDto } from '../../../db/types/interfaces/EventDto';

@Route('admin/event')
@Tags('event')
@Security('jwt')
export class EventsController extends Controller {
  /**
   * Get all events
   */
  @Get()
  public getEvents() {
    return getAllEvents();
  }

  /**
   * Create new event
   */
  @Post()
  public async createEvent(@Body() createEventDto: CreateEventDto) {
    const eventId = await createEvent(createEventDto);
    return { id: eventId };
  }

  /**
   * Update event by eventId
   */
  @Put('{eventId}')
  public async updateEvent(@Path() eventId: number, @Body() updateEventDto: UpdateEventDto) {
    await updateEvent(eventId, updateEventDto);

    return { success: true };
  }

  /**
   * Delete event by eventId
   */
  @Delete('{eventId}')
  public async deleteEvent(@Path() eventId: number) {
    await deleteEvent(eventId);

    return { success: true };
  }
}
