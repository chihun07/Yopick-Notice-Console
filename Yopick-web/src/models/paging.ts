export type Paging = {
  no: number;
  size: number;
  total: number;
  hasMore: boolean;
};

export type PagingSearch<T> = Paging & {
  startDate: string;
  endDate: string;
  searchType?: string;
  searchText?: string;
  data?: T;
};
