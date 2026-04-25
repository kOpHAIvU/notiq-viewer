import { Card, Stack, Text, Title } from '@mantine/core';
import { useTranslation } from 'react-i18next';

function ProfileSettings() {
  const { t } = useTranslation();

  return (
    <Stack p="lg">
      <Title order={2}>{t('settings.profileTitle')}</Title>
      <Card withBorder radius="lg" shadow="sm">
        <Text>{t('settings.profileDescription')}</Text>
      </Card>
    </Stack>
  );
}

export default ProfileSettings;
