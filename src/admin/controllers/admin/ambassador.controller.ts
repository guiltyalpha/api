import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security, Query } from 'tsoa';
import { ambassadorModel } from '../../../db/models/ambassador.model';
import { InternalServerError, InternalServerErrorKeys } from '../../../server/errors';
import { CreateAmbassadorDto } from '../../../db/types/interfaces/ambassador.types';
import { bodyValidator } from '../../helpers/bodyValidator';
import {
  createAmbassador,
  deleteAmbassador,
  findOneAmbassador,
  updateAmbassador,
} from '../../services/ambassador.service';

@Route('admin/ambassador')
@Tags('ambassador')
@Security('jwt')
export class AmbassadorController extends Controller {
  @Get()
  public getAll() {
    try {
      return ambassadorModel.findAll();
    } catch (e) {
      throw new InternalServerError(InternalServerErrorKeys.Default, 'Error on getting All Ambassadors');
    }
  }

  @Get('find')
  public findOne(@Query() contact: string, @Query() method: string) {
    return findOneAmbassador(contact, method);
  }

  @Post()
  public async create(@Body() dto: CreateAmbassadorDto) {
    const validatedBody = await bodyValidator(CreateAmbassadorDto, dto);
    return createAmbassador(validatedBody);
  }

  @Put('{id}')
  public async update(@Path() id: number, @Body() dto: CreateAmbassadorDto) {
    const validatedBody = await bodyValidator(CreateAmbassadorDto, dto);
    return updateAmbassador(id, validatedBody);
  }

  @Delete('{id}')
  public async delete(@Path() id: number) {
    return deleteAmbassador(id);
  }
}
