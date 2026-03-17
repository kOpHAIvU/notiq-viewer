import { gql } from '@apollo/client';

export const LOGIN = gql`
  mutation login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
    }
  }
`;

export const REGISTER = gql`
  mutation register($fullName: String!, $email: String!, $password: String!) {
    register(fullName: $fullName, email: $email, password: $password) {
      token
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

export const LOGIN_WITH_GOOGLE = gql`
  mutation loginWithGoogle($idToken: String!) {
    loginWithGoogle(idToken: $idToken) {
      token
    }
  }
`;
