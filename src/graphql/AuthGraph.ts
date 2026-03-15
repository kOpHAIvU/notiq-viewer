import { gql } from '@apollo/client';

export const LOGIN = gql`
  mutation login($gmail: String!, $password: String!) {
    login(gmail: $gmail, password: $password) {
      message
      data {
        access_token
      }
    }
  }
`;

export const REGISTER = gql`
  mutation register($fullName: String!, $gmail: String!, $password: String!) {
    register(fullName: $fullName, gmail: $gmail, password: $password) {
      message
    }
  }
`;

export const SEND_VERIFICATION_LINK = gql`
  mutation sendVerificationLink($fullName: String!, $gmail: String!, $password: String!) {
    sendVerificationLink(fullName: $fullName, gmail: $gmail, password: $password) {
      message
    }
  }
`;

export const VERIFY_CODE = gql`
  mutation verifyCode($codeId: String!) {
    verifyCode(codeId: $codeId) {
      message
      data {
        access_token
      }
    }
  }
`;
