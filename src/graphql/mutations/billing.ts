import { gql } from '@apollo/client';

export const INITIATE_CHECKOUT = gql`
  mutation initiateCheckout($plan: PlanType!, $provider: PaymentProvider!) {
    initiateCheckout(plan: $plan, provider: $provider) {
      requestId
      provider
      checkoutUrl
      status
    }
  }
`;
