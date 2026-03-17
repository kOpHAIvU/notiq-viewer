import Cookies from 'js-cookie';
import * as pdfjsLib from 'pdfjs-dist';
import { useCallback, useEffect, useRef, useState } from 'react';
import useDrivePicker from 'react-google-drive-picker';
import { useTranslation } from 'react-i18next';

import { DEFAULT_AVATAR } from '~/constants/assets';
import { AUTH_TOKEN_COOKIE } from '~/constants/authConstant';
import { API_BASE } from '~/constants/urls';
import { RecentDocumentRow, getRecentDocuments } from '~/services/graphServices';
import { buildGoogleDriveDownloadUrl } from '~/utils/googleDrive';

export enum FileType {
  DEFAULT = 'Default',
  LUMIN = 'Lumin',
}

export interface FileData {
  filename: string;
  fileId: string;
  ownerName: string;
  ownerId: string;
  avatar: string;
  type: FileType;
  date: string;
  time: string;
}

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const PDF_MIME_TYPE = 'application/pdf';

export function useDashboard() {
  const { t } = useTranslation();
  const [token, setToken] = useState<string | undefined>(Cookies.get(AUTH_TOKEN_COOKIE));
  const [file, setFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isDesc, setIsDesc] = useState(true);
  const [openPicker, authResponse] = useDrivePicker();
  const [warningPopup, setWarningPopup] = useState(false);
  const [warning, setWarning] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [successPopup, setSuccessPopup] = useState(false);
  const [isNoDocs, setIsNoDocs] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [totalDocs, setTotalDocs] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [type, setType] = useState<FileType>(FileType.DEFAULT);
  const [rows, setRows] = useState<FileData[]>([]);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const isFirstRender = useRef(true);

  const showWarning = useCallback((messageKey: string) => {
    setWarning(t(messageKey));
    setWarningPopup(true);
    setTimeout(() => setWarningPopup(false), 2000);
  }, [t]);

  useEffect(() => {
    const interval = setInterval(() => {
      const currentToken = Cookies.get(AUTH_TOKEN_COOKIE);
      console.log('currentToken: ', currentToken);
      setToken((previousToken) => (previousToken !== currentToken ? currentToken : previousToken));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const validatePdfFile = (nextFile: File | undefined) => {
    if (!nextFile) return false;
    if (nextFile.size > MAX_FILE_SIZE || nextFile.type !== PDF_MIME_TYPE) {
      showWarning('dashboard.uploadValidationError');
      return false;
    }

    return true;
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDragEnd = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];
    if (!validatePdfFile(droppedFile)) return;

    setFile(droppedFile);
  };

  const toggleDropdown = (event: React.MouseEvent, fileType: FileType) => {
    event.stopPropagation();

    if (fileType === type) {
      setDropdownOpen(!dropdownOpen);
    } else {
      setDropdownOpen(true);
      setType(fileType);
    }
  };

  const handleLocalClick = () => {
    inputRef.current?.click();
    setDropdownOpen(false);
  };

  const handleDriveClick = () => {
    openPicker({
      clientId: process.env.REACT_APP_GOOGLE_CLIENT_ID ?? '',
      developerKey: process.env.REACT_APP_GOOGLE_API_KEY ?? '',
      viewId: 'DOCS',
      showUploadView: true,
      showUploadFolders: true,
      supportDrives: true,
      multiselect: false,
      callbackFunction: async (data) => {
        if (data.action !== 'picked') return;

        const pickedFile = data.docs[0];
        if (pickedFile.mimeType !== PDF_MIME_TYPE) {
          showWarning('dashboard.uploadValidationError');
          return;
        }

        try {
          const accessToken = authResponse?.access_token;
          if (!accessToken) {
            showWarning('dashboard.googleDriveTokenMissing');
            return;
          }

          const response = await fetch(buildGoogleDriveDownloadUrl(pickedFile.id), {
            headers: { Authorization: `Bearer ${accessToken}` },
          });

          if (!response.ok) {
            showWarning('dashboard.uploadValidationError');
            return;
          }

          const blob = await response.blob();
          setFile(new File([blob], pickedFile.name, { type: pickedFile.mimeType }));
        } catch {
          showWarning('dashboard.googleDriveLoadFailed');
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

    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!validatePdfFile(selectedFile)) return;

    setFile(selectedFile ?? null);
  };

  const checkPdfPassword = async (selectedFile: File): Promise<boolean> => {
    const arrayBuffer = await selectedFile.arrayBuffer();

    try {
      await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      return false;
    } catch (error: unknown) {
      return error instanceof Error && error.name === 'PasswordException';
    }
  };

  useEffect(() => {
    if (!file) return;

    const uploadFile = async () => {
      const fileHasPassword = await checkPdfPassword(file);
      if (fileHasPassword) {
        showWarning('dashboard.passwordProtectedFileError');
        setFile(null);
        return;
      }

      const body = new FormData();
      body.append('file', file);
      body.append('fileName', file.name);
      body.append('fileSize', file.size.toString());
      body.append('type', type);

      const request = new XMLHttpRequest();
      request.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) setIsUploading(true);
      });

      request.onreadystatechange = () => {
        if (request.readyState !== XMLHttpRequest.DONE) return;

        setIsUploading(false);

        if (request.status === 200 || request.status === 201) {
          setSuccessPopup(true);
          setTimeout(() => {
            setSuccessPopup(false);
            window.location.reload();
          }, 1000);
          setFile(null);
          return;
        }

        try {
          const response = JSON.parse(request.responseText) as { message?: string };
          if (response.message === 'Out of memory!') {
            showWarning('dashboard.outOfMemory');
            setFile(null);
          }
        } catch {
          showWarning('dashboard.uploadFailed');
        }
      };

      request.open('POST', `${API_BASE}/pdf-files/upload`);
      if (token) {
        request.setRequestHeader('Authorization', `Bearer ${token}`);
      }
      request.send(body);
    };

    uploadFile().catch(() => {
      setIsUploading(false);
      showWarning('dashboard.uploadFailed');
    });
  }, [file, showWarning, token, type]);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        setIsLoading(true);
        const data = await getRecentDocuments(currentPage, 10, isDesc);
        if (!data) return;

        setTotalDocs(data.totalRecords);
        setPageCount(data.totalPages);
        setIsNoDocs(data.items.length === 0 && currentPage === 1);

        const newRows = data.items.map((item: RecentDocumentRow) => {
          const [time, date] = item.recent.date.split(' ');
          return {
            filename: item.pdf.fileName,
            fileId: item.pdf._id,
            ownerName: item.user.fullName,
            ownerId: item.user._id,
            avatar: item.user.avatar || DEFAULT_AVATAR,
            type: item.pdf.type as FileType,
            date,
            time,
          };
        });

        setRows((previousRows) => [...previousRows, ...newRows]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDocuments().catch(() => {
      setIsLoading(false);
    });
  }, [currentPage, isDesc]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setRows([]);
    setTotalDocs(0);
    setCurrentPage(1);
    setPageCount(1);
  }, [isDesc]);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading && currentPage < pageCount) {
          setCurrentPage((previousPage) => previousPage + 1);
        }
      },
      { root: null, rootMargin: '0px', threshold: 1 }
    );

    observer.observe(target);

    return () => {
      observer.unobserve(target);
    };
  }, [currentPage, isLoading, pageCount]);

  return {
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
  };
}
