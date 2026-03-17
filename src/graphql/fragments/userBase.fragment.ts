import { gql } from '@apollo/client';

export const UserBase = gql`
  fragment UserBase on User {
    _id
    gmail
    fullName
    avatar
    accountType
    isActive
  }
`;
