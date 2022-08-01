import { api } from '@services';
import { GetProjects, HeroSectionData, PartnersData } from '@common/interfaces';

export class HomeService {
  public static getProjects(): Promise<Array<GetProjects>> {
    return api.get('project');
  }

  public static getHeroSection(): Promise<HeroSectionData[]> {
    return api.get('main');
  }

  public static getPartners(): Promise<PartnersData[]> {
    return api.get('partners');
  }
}
