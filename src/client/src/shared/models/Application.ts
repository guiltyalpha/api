export enum EApplicationStatuses {
  Applied = 'applied',
  Whitelisted = 'whitelisted',
  'Not Whitelisted' = 'not-whitelisted',
  'Not Funded' = 'not-funded',
  Participated = 'participated',
}

export type TApplicationStatus = 'Applied' | 'Whitelisted' | 'Not Whitelisted' | 'Not Funded' | 'Participated';

export interface IApplication {
  id: number
  projectName: string
  projectNetwork: string
  projectStartAt: string
  projectEndAt: string
  status: TApplicationStatus
  linkTitle: string
  options?: any
}
