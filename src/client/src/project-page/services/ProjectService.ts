import {api} from "@core/services";

export default class ProjectService {
  constructor() {
  }

  public static getProject(id: string) {
    return api.get(`project/${id}`);
  }
}
