export interface DropListParams {
  placeholder?: string;
  items: Array<DropListItem>;
  className?: string;
  onSelected: (value: any) => void;
}

export interface DropListItem {
  name: string;
  value: any;
  img: string;
}
