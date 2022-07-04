import { api } from '@services';
import { GetProjects, HeroSectionData } from '@common/interfaces';

export class HomeService {
  public static getProjects(): Promise<Array<GetProjects>> {
    return api.get('project');
  }

  public static getHeroSection(): Promise<HeroSectionData[]> {
    return api.get('main');
  }
}
