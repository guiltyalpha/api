export interface SelectListParams {
  selectedValue: any
  items: Array<SelectListItem>
  className?: string
  placeholder?: string
  accessor?: any
  isLoaded?: boolean
  onSelected: (value: any) => void
}

export interface SelectListItem {
  value: any
  name: string
  img?: string
}
