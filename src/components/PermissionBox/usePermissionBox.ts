import { Dispatch, SetStateAction, useEffect, useMemo, useState } from 'react';

import { addUserPermission, setPdfFilePublic } from '~/services/graphServices';
import { PdfData, SharedLink, SharedUser } from '~/types/pdf';

interface UsePermissionBoxParams {
  pdfData: PdfData | null;
  setPermissionPopup: Dispatch<SetStateAction<boolean>>;
}

function buildSharedFileUrl(fileId: string, token: string): string {
  return `${window.location.origin}/file/${fileId}?shared=${token}`;
}

export function usePermissionBox({ pdfData, setPermissionPopup }: UsePermissionBoxParams) {
  const [isPublic, setIsPublic] = useState<boolean>(pdfData?.isPublic || false);
  const [linkReady, setLinkReady] = useState<boolean>(pdfData?.isPublic || false);
  const [sharedUser, setSharedUser] = useState<SharedUser[] | undefined>(pdfData?.sharedWith);
  const [links, setLinks] = useState<SharedLink[]>(pdfData?.sharedLink || []);
  const [saveError, setSaveError] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveProgress, setSaveProgress] = useState<number>(0);
  const [saveIsLoading, setSaveIsLoading] = useState(false);

  useEffect(() => {
    setIsPublic(pdfData?.isPublic || false);
    setLinkReady(pdfData?.isPublic || false);
    setSharedUser(pdfData?.sharedWith);
    setLinks(pdfData?.sharedLink || []);
  }, [pdfData]);

  const editorLink = useMemo(() => links.find((link) => link.access === 'Edit') ?? null, [links]);
  const viewerLink = useMemo(() => links.find((link) => link.access === 'View') ?? null, [links]);

  const handleVisibilityChange = async (value: string) => {
    const nextIsPublic = value === 'public';
    setIsPublic(nextIsPublic);

    if (!pdfData?._id) return;

    const result = await setPdfFilePublic(pdfData._id, nextIsPublic);
    if (!result.error && nextIsPublic && result.sharedLink) {
      setLinks(result.sharedLink);
      setLinkReady(true);
    }

    if (!nextIsPublic) {
      setLinkReady(false);
    }
  };

  const copySharedLink = async (token?: string) => {
    if (!token || !pdfData?._id) return;
    await navigator.clipboard.writeText(buildSharedFileUrl(pdfData._id, token));
  };

  const savePermissions = async () => {
    if (!sharedUser?.length || !pdfData?._id) return;

    setSaveIsLoading(true);
    let hasError = false;

    for (let index = 0; index < sharedUser.length; index += 1) {
      const currentUser = sharedUser[index];

      try {
        setSaveProgress(((index + 1) / sharedUser.length) * 100);

        // eslint-disable-next-line no-await-in-loop
        const result = await addUserPermission(pdfData._id, currentUser.userId, currentUser.access);
        if (!result.success) {
          hasError = true;
          setSaveError(true);
          setTimeout(() => setSaveError(false), 1000);
          break;
        }
      } catch {
        hasError = true;
        break;
      }
    }

    setSaveIsLoading(false);
    setSaveProgress(0);

    if (!hasError) {
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setPermissionPopup(false);
        window.location.reload();
      }, 1000);
    }
  };

  return {
    isPublic,
    linkReady,
    sharedUser,
    setSharedUser,
    editorLink,
    viewerLink,
    saveError,
    saveSuccess,
    saveProgress,
    saveIsLoading,
    setSaveError,
    setSaveSuccess,
    handleVisibilityChange,
    copySharedLink,
    savePermissions,
  };
}
