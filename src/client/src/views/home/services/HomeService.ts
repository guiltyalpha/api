import { api } from '@base/services';
import { GetProjects } from '@common/interfaces';
import { HeroSectionData } from '@base/views/home/models';

export class HomeService {
  public static getProjects(): Promise<Array<GetProjects>> {
    return api.get('project');
  }

  public static getHeroSection(): Promise<HeroSectionData[]> {
    return api.get('main');
  }
}
