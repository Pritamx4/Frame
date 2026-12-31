/**
 * Parses and validates `?page=` and `?limit=` query parameters.
 * Returns `{ error }` if invalid, otherwise `{ page, limit, skip }`.
 */
export function parsePagination(query = {}, { defaultLimit = 10, maxLimit = 50 } = {}) {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? defaultLimit : Number(query.limit);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > maxLimit
  ) {
    return {
      error: `Page must be a positive integer and limit must be between 1 and ${maxLimit}.`,
    };
  }

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

/**
 * Builds the standard pagination metadata object for list responses.
 */
export function buildPagination(page, limit, totalPosts) {
  const totalPages = Math.ceil(totalPosts / limit);

  return {
    currentPage: page,
    totalPages,
    totalPosts,
    limit,
    hasNextPage: page * limit < totalPosts,
    hasPrevPage: page > 1 && page <= totalPages,
  };
}
