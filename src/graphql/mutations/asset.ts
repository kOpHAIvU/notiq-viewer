import { gql } from '@apollo/client';

export const CREATE_IMAGE_UPLOAD = gql`
  mutation createImageUpload($input: CreateImageUploadInput!) {
    createImageUpload(input: $input) {
      uploadId
      url
      fields
    }
  }
`;

export const COMPLETE_IMAGE_UPLOAD = gql`
  mutation completeImageUpload($uploadId: ID!) {
    completeImageUpload(uploadId: $uploadId) {
      id
      width
      height
    }
  }
`;
