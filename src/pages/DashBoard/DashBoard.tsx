import { faArrowDown, faArrowUp, faArrowUpFromBracket, faFile } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Avatar, Button, Group, Paper, ScrollArea, Skeleton, Table, Text } from '@mantine/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { FileType, useDashboard } from './useDashboard';
import { DocsEmpty } from '../../components/DocsEmpty';
import { GuestDashboard } from '../../components/GuestDashboard';
import { UploadProcess } from '../../components/Popup/UploadProcess';
import { UploadSucess } from '../../components/Popup/UploadSucess';
import { UploadWarning } from '../../components/Popup/UploadWarning';
import { LUMIN_ICON_DATA_URI } from '../../constants/assets';
import { useAuth } from '../../hooks/useAuth';

import styles from './DashBoard.module.scss';

function DashBoard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const profile = useAuth();
  const {
    token,
    inputRef,
    dropdownRef,
    loadMoreRef,
    warningPopup,
    setWarningPopup,
    warning,
    isUploading,
    successPopup,
    setSuccessPopup,
    isNoDocs,
    isLoading,
    totalDocs,
    isDragging,
    type,
    rows,
    isDesc,
    dropdownOpen,
    toggleDropdown,
    setIsDesc,
    handleLocalClick,
    handleDriveClick,
    handleFileChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd,
  } = useDashboard();

  if (!token) return <GuestDashboard />;

  return (
    <div
      className={styles.wrapper}
      onDragOver={handleDragOver}
      onDragEnter={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
    >
      {isDragging && (
        <div className={styles.dragOverlay}>
          <FontAwesomeIcon icon={faFile} className={styles.dragIcon} />
          <Text size="xl" fw={600} c="white">
            {t('dashboard.dragAndDrop')}
          </Text>
        </div>
      )}

      <div className={styles.pageHeader}>
        <div>
          <Text className={styles.pageTitle}>{t('dashboard.recentDocuments')}</Text>
          <Text size="sm" c="dimmed">
            {t('dashboard.totalDocuments', { count: totalDocs })}
          </Text>
        </div>

        <Group gap="sm">
          <div style={{ position: 'relative' }}>
            <Button
              leftSection={
                <img src={LUMIN_ICON_DATA_URI} alt={t('accessibility.luminIcon')} style={{ height: 18, width: 18 }} />
              }
              variant="filled"
              className={styles.luminBtn}
              onClick={(event) => toggleDropdown(event, FileType.LUMIN)}
              radius="md"
            >
              {t('dashboard.luminUpload')}
            </Button>
            {dropdownOpen && type === FileType.LUMIN && (
              <div ref={dropdownRef} className={styles.uploadDropdown}>
                <button type="button" className={styles.uploadOption} onClick={handleLocalClick}>
                  {t('dashboard.fromLocalFile')}
                </button>
                <button type="button" className={styles.uploadOption} onClick={handleDriveClick}>
                  {t('dashboard.fromGoogleDrive')}
                </button>
              </div>
            )}
          </div>

          <div style={{ position: 'relative' }}>
            <Button
              leftSection={<FontAwesomeIcon icon={faArrowUpFromBracket} />}
              variant="filled"
              className={styles.defaultBtn}
              onClick={(event) => toggleDropdown(event, FileType.DEFAULT)}
              radius="md"
            >
              {t('dashboard.defaultUpload')}
            </Button>
            {dropdownOpen && type === FileType.DEFAULT && (
              <div ref={dropdownRef} className={styles.uploadDropdown}>
                <button type="button" className={styles.uploadOption} onClick={handleLocalClick}>
                  {t('dashboard.fromLocalFile')}
                </button>
                <button type="button" className={styles.uploadOption} onClick={handleDriveClick}>
                  {t('dashboard.fromGoogleDrive')}
                </button>
              </div>
            )}
          </div>
        </Group>

        <input ref={inputRef} accept=".pdf" type="file" onChange={handleFileChange} style={{ display: 'none' }} />
      </div>

      {isNoDocs ? (
        <DocsEmpty handleLocalClick={handleLocalClick} handleDriveClick={handleDriveClick} />
      ) : (
        <Paper radius="lg" shadow="sm" className={styles.tableCard}>
          <ScrollArea>
            <Table className={styles.table} highlightOnHover verticalSpacing="md">
              <Table.Thead className={styles.thead}>
                <Table.Tr>
                  <Table.Th style={{ width: '50%' }}>{t('dashboard.fileName')}</Table.Th>
                  <Table.Th style={{ width: '30%' }}>{t('dashboard.documentOwner')}</Table.Th>
                  <Table.Th
                    style={{ width: '20%', cursor: 'pointer', userSelect: 'none' }}
                    onClick={() => setIsDesc(!isDesc)}
                  >
                    <Group gap="xs" wrap="nowrap">
                      {t('dashboard.lastUpdated')}
                      <FontAwesomeIcon icon={isDesc ? faArrowDown : faArrowUp} size="sm" />
                    </Group>
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {!isLoading || rows.length > 0
                  ? rows.map((row) => (
                      <Table.Tr
                        key={row.fileId}
                        className={styles.tableRow}
                        onClick={() => navigate(`/file/${row.fileId}`)}
                      >
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Text
                              fw={row.type === FileType.LUMIN ? 600 : 400}
                              c={row.type === FileType.LUMIN ? '#EF3C5B' : undefined}
                              size="sm"
                              lineClamp={1}
                            >
                              {row.filename}
                            </Text>
                            {row.type === FileType.LUMIN && (
                              <img
                                src={LUMIN_ICON_DATA_URI}
                                alt={t('accessibility.luminIcon')}
                                style={{ height: 16, width: 16, flexShrink: 0 }}
                              />
                            )}
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Avatar src={row.avatar} size="sm" radius="xl" />
                            <Text size="sm">
                              {row.ownerName}{' '}
                              {row.ownerId === profile?._id && (
                                <Text span c="blue" size="xs">
                                  {t('common.you')}
                                </Text>
                              )}
                            </Text>
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm" fw={500}>
                            {row.date}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {row.time}
                          </Text>
                        </Table.Td>
                      </Table.Tr>
                    ))
                  : Array.from({ length: 5 }).map((_, index) => (
                      <Table.Tr key={index}>
                        <Table.Td>
                          <Skeleton height={20} radius="sm" />
                        </Table.Td>
                        <Table.Td>
                          <Group gap="xs">
                            <Skeleton height={32} circle />
                            <Skeleton height={20} width={120} radius="sm" />
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Skeleton height={20} width={80} radius="sm" />
                        </Table.Td>
                      </Table.Tr>
                    ))}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        </Paper>
      )}

      <div ref={loadMoreRef} style={{ height: 20, marginTop: 10 }} />

      {warningPopup && <UploadWarning setWarningPopup={setWarningPopup} text={warning} />}
      {successPopup && <UploadSucess setSuccessPopup={setSuccessPopup} />}
      {isUploading && <UploadProcess />}
    </div>
  );
}

export default DashBoard;
