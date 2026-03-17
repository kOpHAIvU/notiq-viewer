import { gql } from '@apollo/client';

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
