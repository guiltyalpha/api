import {api} from "@core/services";
import {GetProjects} from "@common/interfaces";
import {HeroSectionData} from "@home-page/models";

export default class HomeService {
  constructor() {
  }

  public static getProjects(): Promise<Array<GetProjects>> {
    return api.get('project');
  }

  public static getHeroSection(): Promise<HeroSectionData> {
    return api.get('main');
  }
}
