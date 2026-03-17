import { GOOGLE_DRIVE_FILES_API_URL } from '~/constants/externalLinks';

export function buildGoogleDriveDownloadUrl(fileId: string): string {
  return `${GOOGLE_DRIVE_FILES_API_URL}/${fileId}?alt=media`;
}
