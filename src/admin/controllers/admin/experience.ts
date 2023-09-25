import { Controller, Body, Post, Route, Tags, Security } from 'tsoa';
import { createExperience } from '../../services/experience';
import { createExperienceDto } from '../../../db/types/interfaces/ExperienceDto';

@Route('admin/experience')
@Tags('experience')
@Security('jwt')
export class ExperienceController extends Controller {
  /**
   * Generate decimals for sale
   */
  @Post()
  public async create(@Body() experienceDto: createExperienceDto) {
    return createExperience(experienceDto);
  }
}
