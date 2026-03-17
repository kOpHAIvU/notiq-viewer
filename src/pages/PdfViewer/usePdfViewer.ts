import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

import { getPdfFile } from '~/services/graphServices';
import { PdfData } from '~/types/pdf';

export const ZOOM_LEVELS = [
  { value: '0.5', label: '50%' },
  { value: '0.75', label: '75%' },
  { value: '0.9', label: '90%' },
  { value: '1', label: '100%' },
  { value: '1.25', label: '125%' },
  { value: '1.5', label: '150%' },
  { value: '2', label: '200%' },
];

export function usePdfViewer() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const shared = searchParams.get('shared');

  const [permissionPopup, setPermissionPopup] = useState(false);
  const [pdfData, setPdfData] = useState<PdfData | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [fileStatus, setFileStatus] = useState('');
  const [isOwner, setIsOwner] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState(1);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!id) return;

    getPdfFile(id, shared ?? undefined)
      .then(({ data, error }) => {
        setIsLoading(false);

        if (error) {
          setFileStatus(error === 'Not found' ? 'Not found' : 'No permission');
          return;
        }

        if (!data) return;

        const nextPdfData: PdfData = {
          _id: data.file._id,
          url: data.url,
          ownerId: data.file.ownerId,
          access: data.access,
          fileName: data.file.fileName,
          sharedLink: data.file.sharedLink,
          sharedWith: data.file.sharedWith,
          isPublic: data.file.isPublic,
          updatedAt: data.file.updatedAt,
        };

        setPdfData(nextPdfData);
        setPdfUrl(data.url);
        setIsOwner(data.access === 'Owner');
      })
      .catch(() => {
        setIsLoading(false);
        setFileStatus('Not found');
      });
  }, [id, shared]);

  const onDocumentLoadSuccess = ({ numPages: nextNumPages }: { numPages: number }) => {
    setNumPages(nextNumPages);
    setCurrentPage(1);
    setPageInput(1);
  };

  const goToPage = useCallback((page: number) => {
    const clampedPage = Math.max(1, Math.min(numPages, page));
    setCurrentPage(clampedPage);
    setPageInput(clampedPage);
  }, [numPages]);

  const zoomIn = useCallback(() => {
    const currentZoomIndex = ZOOM_LEVELS.findIndex((zoomLevel) => parseFloat(zoomLevel.value) === scale);
    if (currentZoomIndex < ZOOM_LEVELS.length - 1) {
      setScale(parseFloat(ZOOM_LEVELS[currentZoomIndex + 1].value));
    }
  }, [scale]);

  const zoomOut = useCallback(() => {
    const currentZoomIndex = ZOOM_LEVELS.findIndex((zoomLevel) => parseFloat(zoomLevel.value) === scale);
    if (currentZoomIndex > 0) {
      setScale(parseFloat(ZOOM_LEVELS[currentZoomIndex - 1].value));
    }
  }, [scale]);

  const downloadFile = () => {
    if (!pdfUrl || !pdfData) return;

    const anchor = document.createElement('a');
    anchor.href = pdfUrl;
    anchor.download = pdfData.fileName;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!event.ctrlKey) return;

      if (event.key === '=' || event.key === '+') {
        event.preventDefault();
        zoomIn();
      }

      if (event.key === '-' || event.key === '_') {
        event.preventDefault();
        zoomOut();
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;

      event.preventDefault();
      if (event.deltaY < 0) {
        zoomIn();
      } else {
        zoomOut();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [zoomIn, zoomOut]);

  return {
    navigate,
    permissionPopup,
    setPermissionPopup,
    pdfData,
    pdfUrl,
    fileStatus,
    isOwner,
    isLoading,
    numPages,
    currentPage,
    pageInput,
    scale,
    setScale,
    setPageInput,
    onDocumentLoadSuccess,
    goToPage,
    zoomIn,
    zoomOut,
    downloadFile,
  };
}
