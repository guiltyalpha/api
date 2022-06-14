interface INetwork {
  icon: string
  networkName: string
}

export interface IApplication {
  id: number
  name: string
  network: INetwork
  saleDate: any
  tier: string
  status: boolean
  options?: any
}
