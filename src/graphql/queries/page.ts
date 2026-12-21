import { gql } from '@apollo/client';

import { PageDetail, PageRowFields } from '~/graphql/fragments/page.fragment';

export const GET_PAGE = gql`
  query page($id: ID!) {
    page(id: $id) {
      ...PageDetail
    }
  }
  ${PageDetail}
`;

/** The body, on its own: it can be large, and lists and the sidebar never need it. */
export const GET_PAGE_CONTENT = gql`
  query pageContent($id: ID!) {
    page(id: $id) {
      id
      content {
        version
        blocks
        updatedAt
      }
    }
  }
`;

/** Children of a page in order, or the root pages with `parentId: null`. */
export const GET_CHILD_PAGES = gql`
  query childPages($parentId: ID) {
    pages(parentId: $parentId) {
      ...PageRowFields
    }
  }
  ${PageRowFields}
`;

/** Oldest favorite first. */
export const GET_FAVORITE_PAGES = gql`
  query favoritePages {
    favorites {
      ...PageRowFields
    }
  }
  ${PageRowFields}
`;

/** Pages that were trashed themselves, not the ones that went along with a parent. */
export const GET_TRASHED_PAGES = gql`
  query trashedPages {
    trashedPages {
      ...PageRowFields
      ancestors {
        id
        title
      }
    }
  }
  ${PageRowFields}
`;

export const GET_RECENT_PAGES = gql`
  query recentPages {
    recentPages {
      id
      title
      icon {
        type
        value
      }
      updatedAt
      ancestors {
        id
        title
      }
    }
  }
`;

export const SEARCH_PAGES = gql`
  query searchPages($query: String!) {
    searchPages(query: $query) {
      id
      title
      icon {
        type
        value
      }
      updatedAt
      ancestors {
        id
        title
      }
    }
  }
`;
