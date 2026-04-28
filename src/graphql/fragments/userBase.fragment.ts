import { gql } from '@apollo/client';

export const UserBase = gql`
  fragment UserBase on User {
    id
    email
    fullName
    provider
    payment {
      preferredMethod
      subscription {
        tier
        status
        startDate
        endData
        autoRenew
      }
    }
    createdAt
  }
`;
