import { Controller, Body, Post, Route, Tags, Security } from 'tsoa';
import { createExperience, createExperienceLevel } from '../../services/experience';
import { createExperienceDto, createExperienceLevelDto } from '../../../db/types/interfaces/ExperienceDto';

@Route('admin/experience')
@Tags('experience')
@Security('jwt')
export class ExperienceController extends Controller {
  @Post()
  public async create(@Body() experienceDto: createExperienceDto) {
    return createExperience(experienceDto);
  }

  @Post('/level')
  public async createLevel(@Body() experienceLevelDto: createExperienceLevelDto) {
    console.log('experienceLevelDto', experienceLevelDto);
    return createExperienceLevel(experienceLevelDto);
  }
}
