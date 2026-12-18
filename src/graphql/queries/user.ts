import { gql } from '@apollo/client';

import { UserBase } from '~/graphql/fragments/userBase.fragment';

export const GET_CURRENT_USER = gql`
  query getCurrentUser {
    getCurrentUser {
      ...UserBase
    }
  }
  ${UserBase}
`;
