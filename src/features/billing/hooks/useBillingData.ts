import { useQuery } from '@tanstack/react-query';

import { getAvailableUpgrades, getCurrentPlan, getUsageQuota } from '~/services/graphServices/billing';

export function useBillingData() {
  const currentPlanQuery = useQuery({
    queryKey: ['billing', 'currentPlan'],
    queryFn: getCurrentPlan,
  });

  const usageQuotaQuery = useQuery({
    queryKey: ['billing', 'usageQuota'],
    queryFn: getUsageQuota,
  });

  const upgradesQuery = useQuery({
    queryKey: ['billing', 'upgrades'],
    queryFn: getAvailableUpgrades,
  });

  return {
    currentPlanQuery,
    usageQuotaQuery,
    upgradesQuery,
    isLoading: currentPlanQuery.isLoading || usageQuotaQuery.isLoading || upgradesQuery.isLoading,
  };
}
