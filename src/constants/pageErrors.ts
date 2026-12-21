/** The backend's `PageErrorCode` values (notiq-backend docs/specs/pages-api.md §7) the viewer reacts to. */
export const PAGE_ERROR_CODE = {
  PAGE_NOT_FOUND: 201,
  PAGE_IN_TRASH: 202,
  INVALID_MOVE: 203,
} as const;
