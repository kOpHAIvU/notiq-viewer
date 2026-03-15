import { gql } from '@apollo/client';

export const SharedLinkFragment = gql`
  fragment SharedLinkFields on SharedLink {
    _id
    access
    token
  }
`;

export const SharedUserFragment = gql`
  fragment SharedUserFields on SharedUser {
    userId
    access
  }
`;

export const GET_PDF_FILE = gql`
  query getPdfFile($id: ID!, $shared: String) {
    pdfFile(id: $id, shared: $shared) {
      file {
        _id
        fileName
        ownerId
        sharedLink {
          ...SharedLinkFields
        }
        sharedWith {
          ...SharedUserFields
        }
        isPublic
        updatedAt
      }
      url
      access
    }
  }
  ${SharedLinkFragment}
  ${SharedUserFragment}
`;

export const GET_RECENT_DOCUMENTS = gql`
  query getRecentDocuments($page: Int!, $limit: Int!, $isDesc: Boolean!) {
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
`;

export const SET_PDF_FILE_PUBLIC = gql`
  mutation setPdfFilePublic($fileId: ID!, $isPublic: Boolean!) {
    setPdfFilePublic(fileId: $fileId, isPublic: $isPublic) {
      sharedLink {
        _id
        access
        token
      }
    }
  }
`;

export const ADD_USER_PERMISSION = gql`
  mutation addUserPermission($fileId: ID!, $userId: ID!, $access: String!) {
    addUserPermission(fileId: $fileId, userId: $userId, access: $access) {
      success
    }
  }
`;
