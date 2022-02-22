export interface GetProjects {
  id: number;
  previewImage: string;
  subscribeStartAt: Date | null;
  subscribeEndAt: Date | null;
  projectName: string;
  shortDescription: string;
  projectStartAt: Date | null;
  projectEndAt: Date | null;
  hardcap: number;
  projectCurrency: string;
}
