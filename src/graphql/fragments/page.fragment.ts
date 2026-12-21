import { gql } from '@apollo/client';

export const PageDetail = gql`
  fragment PageDetail on Page {
    id
    parentId
    position
    title
    icon {
      type
      value
    }
    coverUrl
    isFavorite
    hasChildren
    fullWidth
    trashedAt
    updatedAt
    ancestors {
      id
      title
    }
  }
`;
