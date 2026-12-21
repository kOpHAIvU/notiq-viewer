import { gql } from '@apollo/client';

import { PageDetail } from '~/graphql/fragments/page.fragment';

/** Returns only `updatedAt`, like UPDATE_PAGE: the page is already on screen and its title may have been typed. */
export const CREATE_PAGE = gql`
  mutation createPage($input: CreatePageInput!) {
    createPage(input: $input) {
      id
      updatedAt
    }
  }
`;

/** Returns only `updatedAt`: echoing the saved fields back would overwrite what was typed while the save was running. */
export const UPDATE_PAGE = gql`
  mutation updatePage($id: ID!, $input: UpdatePageInput!) {
    updatePage(id: $id, input: $input) {
      id
      updatedAt
    }
  }
`;

/** `blocks` is the whole document. Refused with 211 when `expectedVersion` isn't the stored version. */
export const SAVE_PAGE_CONTENT = gql`
  mutation savePageContent($id: ID!, $expectedVersion: Int!, $blocks: JSON!) {
    savePageContent(id: $id, expectedVersion: $expectedVersion, blocks: $blocks) {
      version
      updatedAt
    }
  }
`;

export const UPDATE_PAGE_COVER = gql`
  mutation updatePageCover($id: ID!, $coverAssetId: ID) {
    updatePage(id: $id, input: { coverAssetId: $coverAssetId }) {
      id
      coverUrl
      updatedAt
    }
  }
`;

export const MOVE_PAGE = gql`
  mutation movePage($id: ID!, $parentId: ID, $position: String!) {
    movePage(id: $id, parentId: $parentId, position: $position) {
      ...PageDetail
    }
  }
  ${PageDetail}
`;

export const DUPLICATE_PAGE = gql`
  mutation duplicatePage($id: ID!) {
    duplicatePage(id: $id) {
      ...PageDetail
    }
  }
  ${PageDetail}
`;

export const MARK_PAGE_OPENED = gql`
  mutation markPageOpened($id: ID!) {
    markPageOpened(id: $id)
  }
`;

export const TRASH_PAGE = gql`
  mutation trashPage($id: ID!) {
    trashPage(id: $id) {
      id
      trashedAt
    }
  }
`;

export const RESTORE_PAGE = gql`
  mutation restorePage($id: ID!) {
    restorePage(id: $id) {
      ...PageDetail
    }
  }
  ${PageDetail}
`;

export const DELETE_PAGE_FOREVER = gql`
  mutation deletePageForever($id: ID!) {
    deletePageForever(id: $id)
  }
`;
