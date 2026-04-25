import { Badge, Button, Card, Group, Progress, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import React, { useState } from 'react';

import { useBillingData } from '~/features/billing/hooks/useBillingData';
import { useTranslation } from '~/hooks/useTranslation';
import { initiateCheckout, PaymentProvider, PlanType } from '~/services/graphServices/billing';

const BillingSettings: React.FC = () => {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { currentPlanQuery, usageQuotaQuery, upgradesQuery, isLoading } = useBillingData();

  const currentPlan = currentPlanQuery.data;
  const usageQuota = usageQuotaQuery.data;
  const upgrades = upgradesQuery.data ?? [];

  const usagePercent =
    usageQuota && usageQuota.maxDocuments > 0 ? Math.min((usageQuota.usedDocuments / usageQuota.maxDocuments) * 100, 100) : 0;

  const handleUpgrade = async (plan: PlanType, provider: PaymentProvider) => {
    setIsSubmitting(true);
    try {
      const session = await initiateCheckout(plan, provider);
      if (session?.checkoutUrl) {
        window.open(session.checkoutUrl, '_blank', 'noopener,noreferrer');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack p="lg">
      <Title order={2}>{t('billing.title')}</Title>
      <Card withBorder radius="lg" shadow="sm">
        <Group justify="space-between" mb="xs">
          <Text fw={600}>{t('billing.currentPlanLabel')}</Text>
          <Badge color="dark" variant="light">
            {t(`billing.plan.${(currentPlan?.plan ?? 'FREE').toLowerCase()}`)}
          </Badge>
        </Group>
        <Text size="sm" c="dimmed" mb="md">
          {t('billing.usageSummary', {
            used: usageQuota?.usedDocuments ?? 0,
            quota: usageQuota?.maxDocuments ?? 10,
          })}
        </Text>
        <Progress value={usagePercent} size="lg" radius="xl" color="dark" />
        {usageQuota?.overQuota && (
          <Text c="red" size="sm" mt="sm">
            {t('billing.overQuotaWarning')}
          </Text>
        )}
      </Card>

      <SimpleGrid cols={{ base: 1, md: 2 }}>
        {isLoading ? (
          <Card withBorder radius="lg" shadow="sm">
            <Text size="sm" c="dimmed">
              {t('billing.loading')}
            </Text>
          </Card>
        ) : (
          upgrades.map((upgrade) => (
            <Card withBorder radius="lg" shadow="sm" key={upgrade.plan}>
              <Text fw={600} mb="xs">
                {t(`billing.plan.${upgrade.plan.toLowerCase()}`)}
              </Text>
              <Text size="sm" c="dimmed" mb="md">
                {t(`billing.plan.${upgrade.plan.toLowerCase()}Desc`)}
              </Text>
              <Group>
                <Button color="dark" loading={isSubmitting} onClick={() => handleUpgrade(upgrade.plan, 'ZALOPAY')}>
                  {t('billing.payWithZaloPay')}
                </Button>
                <Button
                  loading={isSubmitting}
                  variant="outline"
                  onClick={() => handleUpgrade(upgrade.plan, 'VNPAY')}
                >
                  {t('billing.payWithVNPay')}
                </Button>
              </Group>
            </Card>
          ))
        )}
      </SimpleGrid>
    </Stack>
  );
};

export default BillingSettings;
