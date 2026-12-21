/** The backend's `PageErrorCode` values (notiq-backend docs/specs/pages-api.md §7). Keep the two in sync. */
export const PAGE_ERROR_CODE = {
  PAGE_NOT_FOUND: 201,
  PAGE_IN_TRASH: 202,
  INVALID_MOVE: 203,
  PAGE_TITLE_TOO_LONG: 204,
  PAGE_NOT_TRASHED: 205,
  INVALID_POSITION: 206,
  PAGE_VERSION_CONFLICT: 211,
  PAGE_TOO_LARGE: 212,
  SAVE_RATE_LIMITED: 213,
  INVALID_DOCUMENT: 221,
  DOCUMENT_TOO_DEEP: 222,
  DOCUMENT_TOO_LONG: 223,
} as const;

export const PAGE_ERROR_TRANSLATION_KEY: Record<number, string> = {
  [PAGE_ERROR_CODE.PAGE_NOT_FOUND]: 'errors.page.notFound',
  [PAGE_ERROR_CODE.PAGE_IN_TRASH]: 'errors.page.inTrash',
  [PAGE_ERROR_CODE.INVALID_MOVE]: 'errors.page.invalidMove',
  [PAGE_ERROR_CODE.PAGE_TITLE_TOO_LONG]: 'errors.page.titleTooLong',
  [PAGE_ERROR_CODE.PAGE_NOT_TRASHED]: 'errors.page.notTrashed',
  [PAGE_ERROR_CODE.INVALID_POSITION]: 'errors.page.invalidPosition',
  [PAGE_ERROR_CODE.PAGE_VERSION_CONFLICT]: 'errors.page.versionConflict',
  [PAGE_ERROR_CODE.PAGE_TOO_LARGE]: 'errors.page.tooLarge',
  [PAGE_ERROR_CODE.SAVE_RATE_LIMITED]: 'errors.page.rateLimited',
  [PAGE_ERROR_CODE.INVALID_DOCUMENT]: 'errors.page.invalidDocument',
  [PAGE_ERROR_CODE.DOCUMENT_TOO_DEEP]: 'errors.page.tooDeep',
  [PAGE_ERROR_CODE.DOCUMENT_TOO_LONG]: 'errors.page.tooLong',
};
