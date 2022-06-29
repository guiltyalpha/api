import { RequestHandler } from 'express';
import { Body, Controller, Delete, Get, Middlewares, Path, Post, Put, Route, Security, Tags } from 'tsoa';
import { bodyValidatingMidlleware } from '../../middlewares';
import { createHeroSection, deleteHeroSection, getHeroSections, updateHeroSection } from '../../services/project';
import { CreateHeroSectionDto, UpdateHeroSectionDto } from '../../types/dto/HeroSectionDto';

@Route('admin/main')
@Tags('main')
@Security('jwt')
export class HeroSectionController extends Controller {
  /**
   * Get all hero sections
   */
  @Get()
  public getHeroSections() {
    return getHeroSections();
  }

  /**
   * Create new hero section
   */
  @Post()
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(CreateHeroSectionDto))
  public async createHeroSection(@Body() createHeroSectionDto: CreateHeroSectionDto) {
    const heroSectionId = await createHeroSection(createHeroSectionDto);

    return { id: heroSectionId };
  }

  /**
   * Update hero section by heroSectionId
   */
  @Put('{heroSectionId}')
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(UpdateHeroSectionDto))
  public async updateHeroSection(@Path() heroSectionId: number, @Body() updateHeroSectionDto: UpdateHeroSectionDto) {
    await updateHeroSection(heroSectionId, updateHeroSectionDto);

    return { success: true };
  }

  /**
   * Delete hero section by heroSectionId
   */
  @Delete('{heroSectionId}')
  public async deleteHeroSection(@Path() heroSectionId: number) {
    await deleteHeroSection(heroSectionId);

    return { success: true };
  }
}
