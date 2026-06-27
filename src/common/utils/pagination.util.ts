import { QueryDto } from '../dto/query.dto';

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export const buildPaginationMeta = (
  total: number,
  page: number,
  limit: number,
): PaginationMeta => {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

export const buildDateFilter = (
  startDate?: string,
  endDate?: string,
): { gte?: Date; lte?: Date } | undefined => {
  if (!startDate && !endDate) return undefined;
  return {
    ...(startDate && { gte: new Date(startDate) }),
    ...(endDate && { lte: new Date(endDate) }),
  };
};

export interface ListQueryOptions {
  searchFields?: string[];
  dateField?: string;
  defaultSortBy?: string;
}

export interface BuiltListQuery {
  where: Record<string, unknown>;
  skip: number;
  take: number;
  orderBy: Record<string, string>;
  page: number;
  limit: number;
}

export const buildListQuery = (
  query: QueryDto,
  options: ListQueryOptions = {},
): BuiltListQuery => {
  const {
    searchFields = [],
    dateField = 'createdAt',
    defaultSortBy = 'createdAt',
  } = options;

  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const sortBy = query.sortBy ?? defaultSortBy;
  const order = query.order ?? 'desc';

  const where: Record<string, unknown> = {};

  if (query.search && searchFields.length > 0) {
    where.OR = searchFields.map((field) => ({
      [field]: { contains: query.search, mode: 'insensitive' },
    }));
  }

  const dateFilter = buildDateFilter(query.startDate, query.endDate);
  if (dateFilter) {
    where[dateField] = dateFilter;
  }

  return {
    where,
    skip: (page - 1) * limit,
    take: limit,
    orderBy: { [sortBy]: order },
    page,
    limit,
  };
};
