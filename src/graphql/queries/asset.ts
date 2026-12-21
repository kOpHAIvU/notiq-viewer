import { gql } from '@apollo/client';

export const GET_ASSET_URLS = gql`
  query assetUrls($ids: [ID!]!) {
    assetUrls(ids: $ids) {
      id
      url
      expiresAt
    }
  }
`;
