import { faArrowDown, faArrowUp, faArrowUpFromBracket, faFile } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Table, Avatar, Text, Button, Group, Skeleton, Paper, ScrollArea } from '@mantine/core';
import Cookies from 'js-cookie';
import * as pdfjsLib from 'pdfjs-dist';
import { useEffect, useRef, useState } from 'react';
import useDrivePicker from 'react-google-drive-picker';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { DocsEmpty } from '../../components/DocsEmpty';
import { GuestDashboard } from '../../components/GuestDashboard';
import { UploadProcess } from '../../components/Popup/UploadProcess';
import { UploadSucess } from '../../components/Popup/UploadSucess';
import { UploadWarning } from '../../components/Popup/UploadWarning';
import { AUTH_TOKEN_COOKIE } from '../../constants/authConstant';
import { API_BASE } from '../../constants/urls';
import { useAuth } from '../../layout/DashBoardLayout';
import { getRecentDocuments } from '../../services/graphServices';

import styles from './DashBoard.module.scss';

const LUMIN_SVG =
  "data:image/svg+xml,%3csvg width='113' height='113' viewBox='0 0 113 113' fill='none' xmlns='http://www.w3.org/2000/svg'%3e %3cg clip-path='url(%23clip0_173_7879)'%3e %3cpath d='M84.3267 0H28.6733C12.8375 0 0 12.8375 0 28.6733V84.3267C0 100.163 12.8375 113 28.6733 113H84.3267C100.163 113 113 100.163 113 84.3267V28.6733C113 12.8375 100.163 0 84.3267 0Z' fill='%23EF3C5B'/%3e %3cpath d='M54.1448 87.3609H54.1196C51.1987 87.3525 48.856 86.0701 47.5234 83.7484C44.7197 78.8662 46.6475 69.856 52.9336 58.168H27.3113C26.5653 58.168 25.8738 57.7698 25.5008 57.1203C25.1279 56.4707 25.1279 55.6744 25.5008 55.0291C37.6248 34.1423 50.9807 24.801 58.851 24.801H58.8762C61.7971 24.8094 64.1398 26.0918 65.4724 28.4135C68.2761 33.2957 66.3483 42.3059 60.058 53.9939H85.6887C86.4347 53.9939 87.1262 54.3921 87.4991 55.0416C87.8721 55.6912 87.8721 56.4875 87.4991 57.1328C75.3752 78.0196 62.015 87.3609 54.1448 87.3651V87.3609Z' fill='white'/%3e %3c/g%3e %3c/svg%3e";

enum FileType {
  DEFAULT = 'Default',
  LUMIN = 'Lumin',
}

interface fileData {
  filename: string;
  fileId: string;
  ownerName: string;
  ownerId: string;
  avatar: string;
  type: FileType;
  date: string;
  time: string;
}

function DashBoard() {
  const { t } = useTranslation('pages/DashBoard');
  const [token, setToken] = useState<string | undefined>(Cookies.get(AUTH_TOKEN_COOKIE));
  const navigate = useNavigate();
  const profile = useAuth();

  const maxSize = 20 * 1024 * 1024;
  const [file, setFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [isDesc, setIsDesc] = useState<boolean>(true);
  const [openPicker, authResponse] = useDrivePicker();

  const [warningPopup, setWarningPopup] = useState(false);
  const [warning, setWarning] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [successPopup, setSuccessPopup] = useState(false);

  const [isNoDocs, setIsNoDocs] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [totalDocs, setTotalDocs] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [type, setType] = useState<FileType>(FileType.DEFAULT);
  const [rows, setRows] = useState<fileData[]>([]);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const currentToken = Cookies.get(AUTH_TOKEN_COOKIE);
      setToken((prev) => (prev !== currentToken ? currentToken : prev));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (!droppedFile) return;
    if (droppedFile.size > maxSize || droppedFile.type !== 'application/pdf') {
      setWarning(t('Please ensure the upload file is not more than 20MB and in .pdf format.'));
      setWarningPopup(true);
      setTimeout(() => setWarningPopup(false), 2000);
      return;
    }
    setFile(droppedFile);
  };

  const toggleDropdown = (e: React.MouseEvent, fileType: FileType) => {
    e.stopPropagation();
    if (fileType === type) setDropdownOpen(!dropdownOpen);
    else {
      setDropdownOpen(true);
      setType(fileType);
    }
  };

  const handleLocalClick = () => {
    inputRef.current?.click();
    setDropdownOpen(false);
  };

  const handleDriveClick = async () => {
    openPicker({
      clientId: process.env.REACT_APP_GOOGLE_CLIENT_ID ?? '',
      developerKey: process.env.REACT_APP_GOOGLE_API_KEY ?? '',
      viewId: 'DOCS',
      showUploadView: true,
      showUploadFolders: true,
      supportDrives: true,
      multiselect: false,
      callbackFunction: async (data) => {
        if (data.action === 'picked') {
          const pickedFile = data.docs[0];
          if (pickedFile.mimeType === 'application/pdf') {
            try {
              const accessToken = authResponse?.access_token;
              if (!accessToken) {
                alert('Google Drive access token not found.');
                return;
              }
              const downloadUrl = `https://www.googleapis.com/drive/v3/files/${pickedFile.id}?alt=media`;
              const response = await fetch(downloadUrl, { headers: { Authorization: `Bearer ${accessToken}` } });
              if (!response.ok) {
                setWarning(t('Please ensure the upload file is not more than 20MB and in .pdf format.'));
                setWarningPopup(true);
                setTimeout(() => setWarningPopup(false), 2000);
                return;
              }
              const blob = await response.blob();
              setFile(new File([blob], pickedFile.name, { type: pickedFile.mimeType }));
            } catch (error) {
              console.error('Error downloading Google Drive file:', error);
              alert('Failed to load file from Google Drive.');
            }
          } else {
            setWarning(t('Please ensure the upload file is not more than 20MB and in .pdf format.'));
            setWarningPopup(true);
            setTimeout(() => setWarningPopup(false), 2000);
          }
        }
      },
    });
    setDropdownOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) document.addEventListener('mousedown', handleClickOutside);
    else document.removeEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    if (selectedFile.size > maxSize) {
      setWarning(t('Please ensure the upload file is not more than 20MB and in .pdf format.'));
      setWarningPopup(true);
      setTimeout(() => setWarningPopup(false), 2000);
      return;
    }
    setFile(selectedFile);
  };

  const checkPdfPassword = async (file: File): Promise<boolean> => {
    const arrayBuffer = await file.arrayBuffer();
    try {
      await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      return false;
    } catch (err: any) {
      return err?.name === 'PasswordException';
    }
  };

  const uploadFile = async () => {
    if (!file) return;
    const isHasPass = await checkPdfPassword(file);
    if (isHasPass) {
      setWarning(t('Please ensure the upload file does not require any password.'));
      setWarningPopup(true);
      setTimeout(() => setWarningPopup(false), 2000);
      setFile(null);
      return;
    }

    const body = new FormData();
    body.append('file', file);
    body.append('fileName', file.name);
    body.append('fileSize', file.size.toString());
    body.append('type', type);

    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) setIsUploading(true);
    });
    xhr.onreadystatechange = () => {
      if (xhr.readyState === XMLHttpRequest.DONE) {
        setIsUploading(false);
        if (xhr.status === 200 || xhr.status === 201) {
          setSuccessPopup(true);
          setTimeout(() => {
            setSuccessPopup(false);
            window.location.reload();
          }, 1000);
          setFile(null);
        } else {
          const response = JSON.parse(xhr.responseText);
          if (response.message === 'Out of memory!') {
            setWarning(t('You have used up all 1GB of space.'));
            setWarningPopup(true);
            setTimeout(() => setWarningPopup(false), 2000);
            setFile(null);
          }
        }
      }
    };
    xhr.open('POST', `${API_BASE}/pdf-files/upload`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.send(body);
  };

  useEffect(() => {
    if (file) uploadFile();
  }, [file]);

  const getAllDocument = async () => {
    try {
      setIsLoading(true);
      const data = await getRecentDocuments(currentPage, 10, isDesc);
      if (!data) return;
      setTotalDocs(data.totalRecords);
      setPageCount(data.totalPages);
      if (data.items.length === 0) setIsNoDocs(true);
      const newRows: fileData[] = data.items.map((item: any) => {
        const [time, date] = item.recent.date.split(' ');
        return {
          filename: item.pdf.fileName,
          fileId: item.pdf._id,
          ownerName: item.user.fullName,
          ownerId: item.user._id,
          avatar: item.user.avatar,
          type: item.pdf.type,
          date,
          time,
        };
      });
      setRows((prev) => [...prev, ...newRows]);
    } catch (error) {
      console.error('Get documents error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getAllDocument();
  }, [currentPage]);

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setRows([]);
    setTotalDocs(0);
    setCurrentPage(1);
    setPageCount(1);
    getAllDocument();
  }, [isDesc]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading && currentPage < pageCount) setCurrentPage((prev) => prev + 1);
      },
      { root: null, rootMargin: '0px', threshold: 1.0 },
    );
    if (loadMoreRef.current) observer.observe(loadMoreRef.current);
    return () => {
      if (loadMoreRef.current) observer.unobserve(loadMoreRef.current);
    };
  }, [isLoading, currentPage, pageCount]);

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
            {t('Drag and drop PDF files here to upload')}
          </Text>
        </div>
      )}

      <div className={styles.pageHeader}>
        <div>
          <Text className={styles.pageTitle}>{t('Recent Document')}</Text>
          <Text size="sm" c="dimmed">
            {t('Total')} <strong>{totalDocs}</strong> {t('documents')}
          </Text>
        </div>

        <Group gap="sm">
          {/* Lumin Upload */}
          <div style={{ position: 'relative' }}>
            <Button
              leftSection={<img src={LUMIN_SVG} alt="lumin" style={{ height: 18, width: 18 }} />}
              variant="filled"
              className={styles.luminBtn}
              onClick={(e) => toggleDropdown(e, FileType.LUMIN)}
              radius="md"
            >
              {t('Lumin Upload')}
            </Button>
            {dropdownOpen && type === FileType.LUMIN && (
              <div ref={dropdownRef} className={styles.uploadDropdown}>
                <div className={styles.uploadOption} onClick={handleLocalClick}>
                  📁 {t('From local file')}
                </div>
                <div className={styles.uploadOption} onClick={async () => handleDriveClick()}>
                  ☁️ {t('From Google Drive')}
                </div>
              </div>
            )}
          </div>

          {/* Default Upload */}
          <div style={{ position: 'relative' }}>
            <Button
              leftSection={<FontAwesomeIcon icon={faArrowUpFromBracket} />}
              variant="filled"
              className={styles.defaultBtn}
              onClick={(e) => toggleDropdown(e, FileType.DEFAULT)}
              radius="md"
            >
              {t('Default Upload')}
            </Button>
            {dropdownOpen && type === FileType.DEFAULT && (
              <div ref={dropdownRef} className={styles.uploadDropdown}>
                <div className={styles.uploadOption} onClick={handleLocalClick}>
                  📁 {t('From local file')}
                </div>
                <div className={styles.uploadOption} onClick={async () => handleDriveClick()}>
                  ☁️ {t('From Google Drive')}
                </div>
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
                  <Table.Th style={{ width: '50%' }}>{t('File name')}</Table.Th>
                  <Table.Th style={{ width: '30%' }}>{t('Document Owner')}</Table.Th>
                  <Table.Th
                    style={{ width: '20%', cursor: 'pointer', userSelect: 'none' }}
                    onClick={() => setIsDesc(!isDesc)}
                  >
                    <Group gap="xs" wrap="nowrap">
                      {t('Last Updated')}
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
                              <img src={LUMIN_SVG} alt="lumin" style={{ height: 16, width: 16, flexShrink: 0 }} />
                            )}
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Avatar
                              src={
                                row.avatar || 'https://i.pinimg.com/736x/5e/e0/82/5ee082781b8c41406a2a50a0f32d6aa6.jpg'
                              }
                              size="sm"
                              radius="xl"
                            />
                            <Text size="sm">
                              {row.ownerName}{' '}
                              {row.ownerId === profile?._id && (
                                <Text span c="blue" size="xs">
                                  {t('(You)')}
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
