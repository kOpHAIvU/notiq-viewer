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
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { ActionIcon, Button, Group, Select, Text, Tooltip } from '@mantine/core';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { Document, Page, pdfjs } from 'react-pdf';

import { usePdfViewer, ZOOM_LEVELS } from './usePdfViewer';
import { Loading } from '../../components/Loading';
import { NoPermission } from '../../components/NoPermission';
import { PermissionBox } from '../../components/PermissionBox';
import NotFoundLayout from '../../layout/NotFoundLayout';

import styles from './PdfViewer.module.scss';

// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/restrict-template-expressions
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const PdfViewer: React.FC = () => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const {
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
  } = usePdfViewer();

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
              {t('pdfViewer.share')}
            </Button>
          )}
          <Button
            variant="white"
            size="xs"
            radius="md"
            leftSection={<FontAwesomeIcon icon={faDownload} />}
            onClick={downloadFile}
            className={styles.toolbarBtn}
          >
            {t('pdfViewer.download')}
          </Button>
        </Group>
      </div>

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
              <Text c="red">{t('pdfViewer.failedToLoadPdf')}</Text>
            </div>
          }
          className={styles.document}
        >
          <Page
            pageNumber={currentPage}
            scale={scale}
            className={styles.page}
            renderTextLayer
            renderAnnotationLayer={false}
          />
        </Document>
      </div>

      <div className={styles.controls}>
        <Group gap="xs" wrap="nowrap">
          <Tooltip label={t('pdfViewer.zoomOutTooltip')}>
            <ActionIcon variant="subtle" color="dark" radius="md" disabled={scale <= 0.5} onClick={zoomOut}>
              <FontAwesomeIcon icon={faMinus} />
            </ActionIcon>
          </Tooltip>

          <Select
            data={ZOOM_LEVELS}
            value={scale.toString()}
            onChange={(value) => value && setScale(parseFloat(value))}
            size="xs"
            radius="md"
            w={80}
            allowDeselect={false}
            classNames={{ input: styles.zoomInput }}
          />

          <Tooltip label={t('pdfViewer.zoomInTooltip')}>
            <ActionIcon variant="subtle" color="dark" radius="md" disabled={scale >= 2} onClick={zoomIn}>
              <FontAwesomeIcon icon={faPlus} />
            </ActionIcon>
          </Tooltip>
        </Group>

        <div className={styles.divider} />

        <Group gap="xs" wrap="nowrap">
          <Tooltip label={t('pdfViewer.firstPageTooltip')}>
            <ActionIcon
              variant="subtle"
              color="dark"
              radius="md"
              disabled={currentPage === 1}
              onClick={() => goToPage(1)}
            >
              <FontAwesomeIcon icon={faAnglesLeft} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label={t('pdfViewer.previousPageTooltip')}>
            <ActionIcon
              variant="subtle"
              color="dark"
              radius="md"
              disabled={currentPage === 1}
              onClick={() => goToPage(currentPage - 1)}
            >
              <FontAwesomeIcon icon={faAngleLeft} />
            </ActionIcon>
          </Tooltip>

          <Group gap="xs" wrap="nowrap">
            <input
              type="number"
              min={1}
              max={numPages}
              value={pageInput}
              onChange={(event) => setPageInput(Number(event.target.value))}
              onBlur={() => goToPage(pageInput)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') goToPage(pageInput);
              }}
              className={styles.pageInput}
              aria-label={t('pdfViewer.pageNumberInputLabel')}
            />
            <Text size="sm" c="dimmed" style={{ whiteSpace: 'nowrap' }}>
              / {numPages}
            </Text>
          </Group>

          <Tooltip label={t('pdfViewer.nextPageTooltip')}>
            <ActionIcon
              variant="subtle"
              color="dark"
              radius="md"
              disabled={currentPage === numPages}
              onClick={() => goToPage(currentPage + 1)}
            >
              <FontAwesomeIcon icon={faAngleRight} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label={t('pdfViewer.lastPageTooltip')}>
            <ActionIcon
              variant="subtle"
              color="dark"
              radius="md"
              disabled={currentPage === numPages}
              onClick={() => goToPage(numPages)}
            >
              <FontAwesomeIcon icon={faAnglesRight} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </div>

      {permissionPopup && <PermissionBox setPermissionPopup={setPermissionPopup} pdfData={pdfData} />}
    </div>
  );
};

export default PdfViewer;
