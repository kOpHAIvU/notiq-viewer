import { gql } from '@apollo/client';

import { PageDetail } from '~/graphql/fragments/page.fragment';

export const GET_PAGE = gql`
  query page($id: ID!) {
    page(id: $id) {
      ...PageDetail
    }
  }
  ${PageDetail}
`;

/** Children of a page in order, or the root pages with `parentId: null`. */
export const GET_CHILD_PAGES = gql`
  query childPages($parentId: ID) {
    pages(parentId: $parentId) {
      id
      position
    }
  }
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
      ancestors {
        id
        title
      }
    }
  }
`;
