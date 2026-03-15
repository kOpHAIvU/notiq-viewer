import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import styles from './PdfViewer.module.scss';
import Cookies from 'js-cookie';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAngleLeft,
  faAngleRight,
  faAnglesLeft,
  faAnglesRight,
  faArrowLeft,
  faArrowUpFromBracket,
  faDownload,
  faMinus,
  faPlus,
} from '@fortawesome/free-solid-svg-icons';
import { PermissionBox } from '../../components/PermissionBox';
import { Loading } from '../../components/Loading';
import NotFoundLayout from '../../layout/NotFoundLayout';
import { NoPermission } from '../../components/NoPermission';
import { useTranslation } from 'react-i18next';
import {
  ActionIcon,
  Button,
  Group,
  Select,
  Text,
  Tooltip,
} from '@mantine/core';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export interface SharedLink {
  access: string;
  token: string;
  _id: string;
}

export interface SharedUser {
  userId: string;
  access: string;
}

export interface PdfData {
  _id: string;
  url: string;
  ownerId: string;
  access: string;
  fileName: string;
  sharedLink: SharedLink[];
  sharedWith: SharedUser[];
  isPublic: boolean;
  updatedAt: string;
}

const ZOOM_LEVELS = [
  { value: '0.5', label: '50%' },
  { value: '0.75', label: '75%' },
  { value: '0.9', label: '90%' },
  { value: '1', label: '100%' },
  { value: '1.25', label: '125%' },
  { value: '1.5', label: '150%' },
  { value: '2', label: '200%' },
];

const PdfViewer: React.FC = () => {
  const { t } = useTranslation('pages/PdfViewer');

  const [token] = useState<string | undefined>(Cookies.get('DITokens'));
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const shared = searchParams.get('shared');

  const [permissionPopup, setPermissionPopup] = useState(false);
  const [pdfData, setPdfData] = useState<PdfData | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [fileStatus, setFileStatus] = useState<string>('');
  const [isOwner, setIsOwner] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageInput, setPageInput] = useState<number>(1);
  const [scale, setScale] = useState<number>(1);

  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch PDF metadata + URL
  useEffect(() => {
    if (!id) return;
    const fetchPdf = async () => {
      try {
        const res = await fetch(
          `${process.env.REACT_APP_BE_URI}/pdf-files/${id}${shared ? `?shared=${shared}` : ''}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );

        if (!res.ok) {
          const err = await res.json();
          if (err.message === 'File id not found') setFileStatus('Not found');
          else setFileStatus('No permission');
          setIsLoading(false);
          return;
        }

        const data = await res.json();
        const d = data.data;

        const pdf: PdfData = {
          _id: d.file._id,
          url: d.url,
          ownerId: d.file.ownerId,
          access: d.access,
          fileName: d.file.fileName,
          sharedLink: d.file.sharedLink,
          sharedWith: d.file.sharedWith,
          isPublic: d.file.isPublic,
          updatedAt: d.file.updatedAt,
        };

        setPdfData(pdf);
        setPdfUrl(d.url);
        setIsOwner(d.access === 'Owner');
      } catch (err) {
        console.error('Fetch PDF error:', err);
        setFileStatus('Not found');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPdf();
  }, [id, shared, token]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setCurrentPage(1);
    setPageInput(1);
  };

  const goToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(numPages, page));
    setCurrentPage(clamped);
    setPageInput(clamped);
  };

  const zoomIn = () => {
    const idx = ZOOM_LEVELS.findIndex((z) => parseFloat(z.value) === scale);
    if (idx < ZOOM_LEVELS.length - 1) setScale(parseFloat(ZOOM_LEVELS[idx + 1].value));
  };

  const zoomOut = () => {
    const idx = ZOOM_LEVELS.findIndex((z) => parseFloat(z.value) === scale);
    if (idx > 0) setScale(parseFloat(ZOOM_LEVELS[idx - 1].value));
  };

  const handleDownload = () => {
    if (!pdfUrl || !pdfData) return;
    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = pdfData.fileName;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
  };

  // Keyboard + wheel zoom
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.ctrlKey) return;
      if (e.key === '=' || e.key === '+') { e.preventDefault(); zoomIn(); }
      if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomOut(); }
    };
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      if (e.deltaY < 0) zoomIn(); else zoomOut();
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [scale]); // eslint-disable-line

  if (fileStatus === 'Not found') return <NotFoundLayout />;
  if (fileStatus === 'No permission') return <NoPermission />;

  if (isLoading) {
    return (
      <div className={styles.loadingWrapper}>
        <Loading />
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      {/* Top toolbar */}
      <div className={styles.toolbar}>
        <Group gap="sm">
          <ActionIcon variant="subtle" color="white" size="lg" onClick={() => navigate(-1)}>
            <FontAwesomeIcon icon={faArrowLeft} />
          </ActionIcon>
          <Text fw={600} size="sm" c="white" className={styles.fileName} lineClamp={1}>
            {pdfData?.fileName}
          </Text>
        </Group>

        <Group gap="xs">
          {isOwner && (
            <Button
              variant="white"
              size="xs"
              radius="md"
              leftSection={<FontAwesomeIcon icon={faArrowUpFromBracket} />}
              onClick={() => setPermissionPopup(true)}
              className={styles.toolbarBtn}
            >
              {t('Share')}
            </Button>
          )}
          <Button
            variant="white"
            size="xs"
            radius="md"
            leftSection={<FontAwesomeIcon icon={faDownload} />}
            onClick={handleDownload}
            className={styles.toolbarBtn}
          >
            {t('Download')}
          </Button>
        </Group>
      </div>

      {/* PDF Content */}
      <div className={styles.content} ref={containerRef}>
        <Document
          file={pdfUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className={styles.loadingWrapper}>
              <Loading />
            </div>
          }
          error={
            <div className={styles.loadingWrapper}>
              <Text c="red">Failed to load PDF.</Text>
            </div>
          }
          className={styles.document}
        >
          <Page
            pageNumber={currentPage}
            scale={scale}
            className={styles.page}
            renderTextLayer={true}
            renderAnnotationLayer={false}
          />
        </Document>
      </div>

      {/* Bottom controls bar */}
      <div className={styles.controls}>
        {/* Zoom */}
        <Group gap="xs" wrap="nowrap">
          <Tooltip label="Zoom out (Ctrl -)">
            <ActionIcon
              variant="subtle"
              color="dark"
              radius="md"
              disabled={scale <= 0.5}
              onClick={zoomOut}
            >
              <FontAwesomeIcon icon={faMinus} />
            </ActionIcon>
          </Tooltip>

          <Select
            data={ZOOM_LEVELS}
            value={scale.toString()}
            onChange={(v) => v && setScale(parseFloat(v))}
            size="xs"
            radius="md"
            w={80}
            allowDeselect={false}
            classNames={{ input: styles.zoomInput }}
          />

          <Tooltip label="Zoom in (Ctrl +)">
            <ActionIcon
              variant="subtle"
              color="dark"
              radius="md"
              disabled={scale >= 2}
              onClick={zoomIn}
            >
              <FontAwesomeIcon icon={faPlus} />
            </ActionIcon>
          </Tooltip>
        </Group>

        {/* Divider */}
        <div className={styles.divider} />

        {/* Pagination */}
        <Group gap="xs" wrap="nowrap">
          <Tooltip label="First page">
            <ActionIcon variant="subtle" color="dark" radius="md" disabled={currentPage === 1} onClick={() => goToPage(1)}>
              <FontAwesomeIcon icon={faAnglesLeft} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Previous page">
            <ActionIcon variant="subtle" color="dark" radius="md" disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)}>
              <FontAwesomeIcon icon={faAngleLeft} />
            </ActionIcon>
          </Tooltip>

          <Group gap="xs" wrap="nowrap">
            <input
              type="number"
              min={1}
              max={numPages}
              value={pageInput}
              onChange={(e) => setPageInput(Number(e.target.value))}
              onBlur={() => goToPage(pageInput)}
              onKeyDown={(e) => { if (e.key === 'Enter') goToPage(pageInput); }}
              className={styles.pageInput}
              aria-label="Page number"
            />
            <Text size="sm" c="dimmed" style={{ whiteSpace: 'nowrap' }}>
              / {numPages}
            </Text>
          </Group>

          <Tooltip label="Next page">
            <ActionIcon variant="subtle" color="dark" radius="md" disabled={currentPage === numPages} onClick={() => goToPage(currentPage + 1)}>
              <FontAwesomeIcon icon={faAngleRight} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Last page">
            <ActionIcon variant="subtle" color="dark" radius="md" disabled={currentPage === numPages} onClick={() => goToPage(numPages)}>
              <FontAwesomeIcon icon={faAnglesRight} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </div>

      {permissionPopup && (
        <PermissionBox
          access={pdfData?.access}
          setPermissionPopup={setPermissionPopup}
          pdfData={pdfData}
        />
      )}
    </div>
  );
};

export default PdfViewer;
