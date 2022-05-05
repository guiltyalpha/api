export interface DropListParams {
  placeholder?: string;
  items: Array<DropListItem>;
  onSelected: (value: any) => void;
}

export interface DropListItem {
  name: string;
  value: any;
}
