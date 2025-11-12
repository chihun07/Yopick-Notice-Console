export interface Notice {
  id: number;
  title: string;
  author: string;
  content?: string | null;
  pinLevel: number;
  isPosted: boolean;
  postedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  viewCount: number;
  isModified: boolean;
};

export type NoticeSelect = Notice;

export type NoticeSummary = Pick<
  Notice,
  "id" | "title" | "author" | "pinLevel" | "postedAt" | "createdAt" | "isModified"
>;

export type NoticePageResult = {
  data: Notice[];
  meta: {
    page?: number;
    size?: number;
    total?: number;
    hasMore?: boolean;
    startDate?: string;
    endDate?: string;
    searchType?: string;
    searchText?: string;
  };
};

export type NoticeDraft = {
  title: string;
  author: string;
  content?: string | null;
  pinLevel: number;
  isPosted: boolean;
  postedAt?: string | null;
};

export type NoticeUpdate = NoticeDraft & {
  id: number;
  updatedAt?: string;
  isModified?: boolean;
};

