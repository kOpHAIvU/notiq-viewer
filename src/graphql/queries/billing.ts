import { gql } from '@apollo/client';

export const GET_CURRENT_PLAN = gql`
  query getCurrentPlan {
    currentPlan {
      userId
      plan
      status
      updatedAt
    }
  }
`;

export const GET_USAGE_QUOTA = gql`
  query getUsageQuota {
    usageQuota {
      plan
      usedDocuments
      maxDocuments
      overQuota
    }
  }
`;

export const GET_AVAILABLE_UPGRADES = gql`
  query getAvailableUpgrades {
    availableUpgrades {
      plan
      maxDocuments
      includesAdvancedSharing
    }
  }
`;
