import { INITIATE_CHECKOUT } from '~/graphql/mutations/billing';
import { GET_AVAILABLE_UPGRADES, GET_CURRENT_PLAN, GET_USAGE_QUOTA } from '~/graphql/queries/billing';
import { client } from '~/services/apollo/client';

export type PlanType = 'FREE' | 'PRO' | 'BUSINESS';
export type PaymentProvider = 'ZALOPAY' | 'VNPAY';

export interface CurrentPlan {
  userId: string;
  plan: PlanType;
  status: string;
  updatedAt?: string | null;
}

export interface UsageQuota {
  plan: PlanType;
  usedDocuments: number;
  maxDocuments: number;
  overQuota: boolean;
}

export interface UpgradeOption {
  plan: PlanType;
  maxDocuments: number;
  includesAdvancedSharing: boolean;
}

export interface CheckoutSession {
  requestId: string;
  provider: PaymentProvider;
  checkoutUrl: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELED';
}

export async function getCurrentPlan(): Promise<CurrentPlan | null> {
  const res = await client.query<{ currentPlan?: CurrentPlan }>({ query: GET_CURRENT_PLAN, fetchPolicy: 'network-only' });
  if (res.errors?.length) return null;
  return res.data?.currentPlan ?? null;
}

export async function getUsageQuota(): Promise<UsageQuota | null> {
  const res = await client.query<{ usageQuota?: UsageQuota }>({ query: GET_USAGE_QUOTA, fetchPolicy: 'network-only' });
  if (res.errors?.length) return null;
  return res.data?.usageQuota ?? null;
}

export async function getAvailableUpgrades(): Promise<UpgradeOption[]> {
  const res = await client.query<{ availableUpgrades?: UpgradeOption[] }>({ query: GET_AVAILABLE_UPGRADES, fetchPolicy: 'network-only' });
  if (res.errors?.length) return [];
  return res.data?.availableUpgrades ?? [];
}

export async function initiateCheckout(plan: PlanType, provider: PaymentProvider): Promise<CheckoutSession | null> {
  const res = await client.mutate<{ initiateCheckout?: CheckoutSession }>({
    mutation: INITIATE_CHECKOUT,
    variables: { plan, provider },
  });
  if (res.errors?.length) return null;
  return res.data?.initiateCheckout ?? null;
}
