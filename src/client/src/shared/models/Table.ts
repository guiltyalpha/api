import { ReactNode } from "react";

export interface ITableColumn<T> {
  hash: string
  header: string
  render: React.ComponentType<T> | ((props: T & {
    children?: ReactNode;
  }, context?: any) => string | number)
  hideHeader?: boolean
  width?: string
}
