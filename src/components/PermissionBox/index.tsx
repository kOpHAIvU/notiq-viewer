import { faGlobe, faLock, faCopy } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState } from 'react';
import { UserItem } from '../UserItem';
import { AdminItem } from '../AdminItem';
import { PdfData, SharedLink, SharedUser } from '../../pages/PdfViewer';
import { SearchUser } from '../SearchUser';
import Cookies from 'js-cookie';
import { PermissionSuccess } from '../Popup/PermissionSuccess';
import { PermissionError } from '../Popup/PermissionError';
import { PermissionOnProcess } from '../Popup/PermissionOnProcess';
import { useTranslation } from 'react-i18next';
import { ToastContainer, toast, Bounce } from 'react-toastify';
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
  const token = Cookies.get('DITokens');
  const notify = () => toast(t('Link coppied!'));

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

  const handleVisibilityChange = async (val: string) => {
    const newState = val === 'public';
    setIsPublic(newState);
    await patchPublic(newState);
  };

  const patchPublic = async (newState: boolean) => {
    try {
      const res = await fetch(`${process.env.REACT_APP_BE_URI}/pdf-files/public`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId: pdfData?._id, isPublic: newState }),
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Error');
      const responseData = await res.json();
      if (newState) { setLink(responseData.data.sharedLink); setLinkResponsed(true); }
    } catch (error) {
      console.error('patchPublic error:', error);
    }
  };

  const postUserPermission = async () => {
    if (!sharedUser || sharedUser.length === 0) return;
    try {
      setSaveIsLoading(true);
      await Promise.all(
        sharedUser.map(async (item, index) => {
          setSaveProgress(((index + 1) / sharedUser.length) * 100);
          const res = await fetch(`${process.env.REACT_APP_BE_URI}/pdf-files/add-user-permission`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ fileId: pdfData?._id, userId: item.userId, access: item.access }),
          });
          if (!res.ok) {
            setSaveIsLoading(false);
            setSaveError(true);
            setTimeout(() => setSaveError(false), 1000);
            throw new Error((await res.json()).message || 'Error');
          }
          return (await res.json()).data;
        }),
      );
      setSaveIsLoading(false);
      setSaveProgress(0);
      setSaveSuccess(true);
      setTimeout(() => { setSaveSuccess(false); setPermissionPopup(false); window.location.reload(); }, 1000);
    } catch (error) {
      console.error('postUserPermission error:', error);
    }
  };

  const copyLink = (token: string) => {
    navigator.clipboard.writeText(`${process.env.REACT_APP_FE_URI}/file/${pdfData?._id}?shared=${token}`);
    notify();
  };

  return (
    <>
      <div className={styles.overlay} onClick={() => setPermissionPopup(false)}>
        <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div className={styles.modalHeader}>
            <div>
              <Text fw={700} size="lg" c="blue.8" lineClamp={1}>
                {t('Share')} &quot;{pdfData?.fileName}&quot;
              </Text>
            </div>
            <button className={styles.closeBtn} onClick={() => setPermissionPopup(false)}>✕</button>
          </div>

          <Divider my="sm" color="blue.1" />

          {isPublic && (
            <SearchUser fileId={pdfData?._id} sharedUser={sharedUser} setSharedUser={setSharedUser} />
          )}

          <ScrollArea mah={240} mt="sm">
            <Stack gap="xs">
              <AdminItem ownerId={pdfData?.ownerId} />
              {isPublic && linkResponsed && sharedUser?.map((item, index) => (
                <UserItem key={index} sharedUser={item} setSharedUser={setSharedUser} />
              ))}
            </Stack>
          </ScrollArea>

          {isPublic && linkResponsed && link.length >= 2 && (
            <>
              <Divider my="sm" color="blue.1" label={<Text size="xs" c="blue.6">{t('Public Access')}</Text>} labelPosition="left" />
              <Stack gap="xs">
                <Paper p="sm" radius="md" bg="blue.0" className={styles.linkRow}>
                  <div>
                    <Text size="sm" fw={600}>{t('Editor shared link')}</Text>
                    <Text size="xs" c="dimmed">{t('Anyone with an Internet connection and this link can edit it.')}</Text>
                  </div>
                  <Tooltip label={t('Copy link')} position="top">
                    <ActionIcon variant="light" color="blue" radius="md" onClick={() => copyLink(link[0].token)}>
                      <FontAwesomeIcon icon={faCopy} />
                    </ActionIcon>
                  </Tooltip>
                </Paper>
                <Paper p="sm" radius="md" bg="blue.0" className={styles.linkRow}>
                  <div>
                    <Text size="sm" fw={600}>{t('Viewer shared link')}</Text>
                    <Text size="xs" c="dimmed">{t('Anyone with an Internet connection and this link can view it.')}</Text>
                  </div>
                  <Tooltip label={t('Copy link')} position="top">
                    <ActionIcon variant="light" color="blue" radius="md" onClick={() => copyLink(link[1].token)}>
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
                { label: <Group gap="xs"><FontAwesomeIcon icon={faGlobe} />{t('Public')}</Group>, value: 'public' },
                { label: <Group gap="xs"><FontAwesomeIcon icon={faLock} />{t('Private')}</Group>, value: 'private' },
              ]}
              className={styles.segmented}
            />
            <Button
              size="sm"
              radius="md"
              onClick={postUserPermission}
              className={styles.saveBtn}
            >
              {t('Save')}
            </Button>
          </Group>
        </div>
      </div>

      {saveSuccess && <PermissionSuccess setSaveSuccess={setSaveSuccess} />}
      {saveError && <PermissionError setSaveError={setSaveError} />}
      {saveIsLoading && <PermissionOnProcess saveProgress={saveProgress} />}
      <ToastContainer position="bottom-right" autoClose={1000} hideProgressBar newestOnTop={false} closeOnClick={false} rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light" transition={Bounce} />
    </>
  );
}
