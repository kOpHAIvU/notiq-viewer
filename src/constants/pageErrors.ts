/** The backend's `PageErrorCode` values (notiq-backend docs/specs/pages-api.md §7). Keep the two in sync. */
export const PAGE_ERROR_CODE = {
  PAGE_NOT_FOUND: 201,
  PAGE_IN_TRASH: 202,
  INVALID_MOVE: 203,
  PAGE_TITLE_TOO_LONG: 204,
  PAGE_NOT_TRASHED: 205,
  INVALID_POSITION: 206,
} as const;

export const PAGE_ERROR_TRANSLATION_KEY: Record<number, string> = {
  [PAGE_ERROR_CODE.PAGE_NOT_FOUND]: 'errors.page.notFound',
  [PAGE_ERROR_CODE.PAGE_IN_TRASH]: 'errors.page.inTrash',
  [PAGE_ERROR_CODE.INVALID_MOVE]: 'errors.page.invalidMove',
  [PAGE_ERROR_CODE.PAGE_TITLE_TOO_LONG]: 'errors.page.titleTooLong',
  [PAGE_ERROR_CODE.PAGE_NOT_TRASHED]: 'errors.page.notTrashed',
  [PAGE_ERROR_CODE.INVALID_POSITION]: 'errors.page.invalidPosition',
};
