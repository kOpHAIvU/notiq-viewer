import { faGlobe, faLock, faCopy } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Stack,
  Text,
  Group,
  Button,
  SegmentedControl,
  Divider,
  Paper,
  ActionIcon,
  Tooltip,
  ScrollArea,
} from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ToastContainer, Bounce } from 'react-toastify';

import { PdfData, SharedLink, SharedUser } from '../../pages/PdfViewer';
import { setPdfFilePublic, addUserPermission } from '../../services/graphServices';
import { AdminItem } from '../AdminItem';
import { PermissionError } from '../Popup/PermissionError';
import { PermissionOnProcess } from '../Popup/PermissionOnProcess';
import { PermissionSuccess } from '../Popup/PermissionSuccess';
import { SearchUser } from '../SearchUser';
import { UserItem } from '../UserItem';

import styles from './PermissionBox.module.scss';

export function PermissionBox({
  setPermissionPopup,
  pdfData,
}: {
  access: string | undefined;
  setPermissionPopup: (val: boolean) => void;
  pdfData: PdfData | null;
}) {
  const { t } = useTranslation('components/PermissionBox');

  const [isPublic, setIsPublic] = useState<boolean>(pdfData?.isPublic || false);
  const [linkResponsed, setLinkResponsed] = useState<boolean>(pdfData?.isPublic || false);
  const [sharedUser, setSharedUser] = useState<SharedUser[] | undefined>(pdfData?.sharedWith);
  const [link, setLink] = useState<SharedLink[]>(pdfData?.sharedLink || []);

  const [saveError, setSaveError] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveProgress, setSaveProgress] = useState<number>(0);
  const [saveIsLoading, setSaveIsLoading] = useState(false);

  useEffect(() => {
    if (pdfData?.isPublic !== undefined) setIsPublic(pdfData.isPublic);
  }, [pdfData]);

  const patchPublic = async (newState: boolean) => {
    if (!pdfData?._id) return;
    const result = await setPdfFilePublic(pdfData._id, newState);
    if (result.error) console.error('patchPublic error:', result.error);
    else if (newState && result.sharedLink) {
      setLink(result.sharedLink);
      setLinkResponsed(true);
    }
  };

  const handleVisibilityChange = async (val: string) => {
    const newState = val === 'public';
    setIsPublic(newState);
    await patchPublic(newState);
  };

  const postUserPermission = async () => {
    if (!sharedUser?.length || !pdfData?._id) return;

    setSaveIsLoading(true);
    let hasError = false;

    for (let i = 0; i < sharedUser.length; i++) {
      try {
        setSaveProgress(((i + 1) / sharedUser.length) * 100);

        // eslint-disable-next-line no-await-in-loop
        const result = await addUserPermission(pdfData._id, sharedUser[i].userId, sharedUser[i].access);

        if (!result.success) {
          hasError = true;
          setSaveError(true);
          setTimeout(() => setSaveError(false), 1000);
          break;
        }
      } catch (err) {
        console.error(err);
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

  const copyLink = () => {
    console.log('ye');
  };

  return (
    <>
      <button className={styles.overlay} onClick={() => setPermissionPopup(false)}>
        <button className={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div className={styles.modalHeader}>
            <div>
              <Text fw={700} size="lg" c="blue.8" lineClamp={1}>
                {t('Share')} &quot;{pdfData?.fileName}&quot;
              </Text>
            </div>
            <button className={styles.closeBtn} onClick={() => setPermissionPopup(false)}>
              ✕
            </button>
          </div>

          <Divider my="sm" color="blue.1" />

          {isPublic && <SearchUser fileId={pdfData?._id} sharedUser={sharedUser} setSharedUser={setSharedUser} />}

          <ScrollArea mah={240} mt="sm">
            <Stack gap="xs">
              <AdminItem ownerId={pdfData?.ownerId || ''} />
              {isPublic &&
                linkResponsed &&
                sharedUser?.map((item, index) => (
                  <UserItem key={index} sharedUser={item} />
                ))}
            </Stack>
          </ScrollArea>

          {isPublic && linkResponsed && link.length >= 2 && (
            <>
              <Divider
                my="sm"
                color="blue.1"
                label={
                  <Text size="xs" c="blue.6">
                    {t('Public Access')}
                  </Text>
                }
                labelPosition="left"
              />
              <Stack gap="xs">
                <Paper p="sm" radius="md" bg="blue.0" className={styles.linkRow}>
                  <div>
                    <Text size="sm" fw={600}>
                      {t('Editor shared link')}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {t('Anyone with an Internet connection and this link can edit it.')}
                    </Text>
                  </div>
                  <Tooltip label={t('Copy link')} position="top">
                    <ActionIcon variant="light" color="blue" radius="md" onClick={() => copyLink()}>
                      <FontAwesomeIcon icon={faCopy} />
                    </ActionIcon>
                  </Tooltip>
                </Paper>
                <Paper p="sm" radius="md" bg="blue.0" className={styles.linkRow}>
                  <div>
                    <Text size="sm" fw={600}>
                      {t('Viewer shared link')}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {t('Anyone with an Internet connection and this link can view it.')}
                    </Text>
                  </div>
                  <Tooltip label={t('Copy link')} position="top">
                    <ActionIcon variant="light" color="blue" radius="md" onClick={() => copyLink()}>
                      <FontAwesomeIcon icon={faCopy} />
                    </ActionIcon>
                  </Tooltip>
                </Paper>
              </Stack>
            </>
          )}

          <Divider my="sm" color="blue.1" />

          <Group justify="space-between" align="center">
            <SegmentedControl
              value={isPublic ? 'public' : 'private'}
              onChange={handleVisibilityChange}
              size="sm"
              radius="md"
              data={[
                {
                  label: (
                    <Group gap="xs">
                      <FontAwesomeIcon icon={faGlobe} />
                      {t('Public')}
                    </Group>
                  ),
                  value: 'public',
                },
                {
                  label: (
                    <Group gap="xs">
                      <FontAwesomeIcon icon={faLock} />
                      {t('Private')}
                    </Group>
                  ),
                  value: 'private',
                },
              ]}
              className={styles.segmented}
            />
            <Button size="sm" radius="md" onClick={postUserPermission} className={styles.saveBtn}>
              {t('Save')}
            </Button>
          </Group>
        </button>
      </button>

      {saveSuccess && <PermissionSuccess setSaveSuccess={setSaveSuccess} />}
      {saveError && <PermissionError setSaveError={setSaveError} />}
      {saveIsLoading && <PermissionOnProcess saveProgress={saveProgress} />}
      <ToastContainer
        position="bottom-right"
        autoClose={1000}
        hideProgressBar
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Bounce}
      />
    </>
  );
}
