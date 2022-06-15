interface INetwork {
  icon: string
  networkName: string
}

export interface IApplication {
  id: number
  projectName: string
  projectNetwork: INetwork
  projectStartAt: string
  projectEndAt: string
  status: string
  linkTitle: string
  options?: any
}
