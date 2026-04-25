import { faCopy, faGlobe, faLock } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  ActionIcon,
  Button,
  Divider,
  Group,
  Paper,
  ScrollArea,
  SegmentedControl,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { PdfData } from '~/types/pdf';

import { AdminItem } from '../AdminItem';
import { usePermissionBox } from './usePermissionBox';
import { PermissionError } from '../Popup/PermissionError';
import { PermissionOnProcess } from '../Popup/PermissionOnProcess';
import { PermissionSuccess } from '../Popup/PermissionSuccess';
import { SearchUser } from '../SearchUser';
import { UserItem } from '../UserItem';

import styles from './PermissionBox.module.scss';

interface PermissionBoxProps {
  setPermissionPopup: React.Dispatch<React.SetStateAction<boolean>>;
  pdfData: PdfData | null;
}

export function PermissionBox({ setPermissionPopup, pdfData }: PermissionBoxProps) {
  const { t } = useTranslation();
  const {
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
  } = usePermissionBox({ pdfData, setPermissionPopup });

  return (
    <>
      <div
        className={styles.overlay}
        onClick={() => setPermissionPopup(false)}
        onKeyDown={() => undefined}
        role="presentation"
      >
        <div className={styles.modal} onClick={(event) => event.stopPropagation()} role="presentation">
          <div className={styles.modalHeader}>
            <div>
              <Text fw={700} size="lg" c="blue.8" lineClamp={1}>
                {t('permissionBox.shareTitle', { fileName: pdfData?.fileName ?? '' })}
              </Text>
            </div>
            <button type="button" className={styles.closeBtn} onClick={() => setPermissionPopup(false)}>
              ✕
            </button>
          </div>

          <Divider my="sm" color="blue.1" />

          {isPublic && <SearchUser fileId={pdfData?._id} sharedUser={sharedUser} setSharedUser={setSharedUser} />}

          <ScrollArea mah={240} mt="sm">
            <Stack gap="xs">
              <AdminItem ownerId={pdfData?.ownerId || ''} />
              {isPublic && linkReady && sharedUser?.map((item) => <UserItem key={item.userId} sharedUser={item} />)}
            </Stack>
          </ScrollArea>

          {isPublic && linkReady && (editorLink || viewerLink) && (
            <>
              <Divider
                my="sm"
                color="blue.1"
                label={
                  <Text size="xs" c="blue.6">
                    {t('permissionBox.publicAccess')}
                  </Text>
                }
                labelPosition="left"
              />
              <Stack gap="xs">
                {editorLink && (
                  <Paper p="sm" radius="md" bg="blue.0" className={styles.linkRow}>
                    <div>
                      <Text size="sm" fw={600}>
                        {t('permissionBox.editorSharedLink')}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {t('permissionBox.editorSharedLinkDescription')}
                      </Text>
                    </div>
                    <Tooltip label={t('permissionBox.copyLink')} position="top">
                      <ActionIcon
                        variant="light"
                        color="blue"
                        radius="md"
                        onClick={() => copySharedLink(editorLink.token).catch(() => undefined)}
                      >
                        <FontAwesomeIcon icon={faCopy} />
                      </ActionIcon>
                    </Tooltip>
                  </Paper>
                )}
                {viewerLink && (
                  <Paper p="sm" radius="md" bg="blue.0" className={styles.linkRow}>
                    <div>
                      <Text size="sm" fw={600}>
                        {t('permissionBox.viewerSharedLink')}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {t('permissionBox.viewerSharedLinkDescription')}
                      </Text>
                    </div>
                    <Tooltip label={t('permissionBox.copyLink')} position="top">
                      <ActionIcon
                        variant="light"
                        color="blue"
                        radius="md"
                        onClick={() => copySharedLink(viewerLink.token).catch(() => undefined)}
                      >
                        <FontAwesomeIcon icon={faCopy} />
                      </ActionIcon>
                    </Tooltip>
                  </Paper>
                )}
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
                      {t('permissionBox.public')}
                    </Group>
                  ),
                  value: 'public',
                },
                {
                  label: (
                    <Group gap="xs">
                      <FontAwesomeIcon icon={faLock} />
                      {t('permissionBox.private')}
                    </Group>
                  ),
                  value: 'private',
                },
              ]}
              className={styles.segmented}
            />
            <Button
              size="sm"
              radius="md"
              onClick={() => savePermissions().catch(() => undefined)}
              className={styles.saveBtn}
            >
              {t('common.save')}
            </Button>
          </Group>
        </div>
      </div>

      {saveSuccess && <PermissionSuccess setSaveSuccess={() => setSaveSuccess(false)} />}
      {saveError && <PermissionError setSaveError={setSaveError} />}
      {saveIsLoading && <PermissionOnProcess saveProgress={saveProgress} />}
    </>
  );
}
