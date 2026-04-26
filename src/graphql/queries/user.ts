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

export const SEARCH_USERS = gql`
  query searchUsers($fileId: ID, $searchInput: String!) {
    searchUsers(fileId: $fileId, searchInput: $searchInput) {
      user {
        _id
        avatar
        fullName
        gmail
      }
    }
  }
`;

export const GET_DASHBOARD = gql`
  query getDashboard($page: Int!, $limit: Int!, $isDesc: Boolean!) {
    me {
      ...UserBase
    }
    recentDocuments(page: $page, limit: $limit, isDesc: $isDesc) {
      totalRecords
      totalPages
      items {
        pdf {
          _id
          fileName
          type
        }
        user {
          _id
          fullName
          avatar
        }
        recent {
          date
        }
      }
    }
  }
  ${UserBase}
`;
