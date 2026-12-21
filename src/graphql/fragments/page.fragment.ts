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

/** What a row in the sidebar needs. No `ancestors`: they cost the server a lookup per level. */
export const PageRowFields = gql`
  fragment PageRowFields on Page {
    id
    parentId
    position
    title
    icon {
      type
      value
    }
    isFavorite
    hasChildren
    trashedAt
    updatedAt
  }
`;
