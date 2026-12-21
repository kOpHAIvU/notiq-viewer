import { act, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toaster } from '@vulh/dsys';
import type { ReactNode } from 'react';

import { mockGraphql } from '~/test/graphql';
import { makeImage, makeUploadHandlers, mockUploads } from '~/test/upload';

import { useImageUpload } from './useImageUpload';

const setup = () => {
  const posts = mockUploads();
  mockGraphql(makeUploadHandlers());
  const onUploaded = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <>
      {children}
      <Toaster />
    </>
  );
  const { result } = renderHook(() => useImageUpload('p1', 'COVER', onUploaded), { wrapper });
  const start = async (file = makeImage()) => {
    act(() => {
      void result.current.start(file);
    });
    await waitFor(() => expect(posts.length).toBeGreaterThan(0));
  };
  return { posts, onUploaded, result, start };
};

describe('useImageUpload', () => {
  it('shows progress, then hands over the asset id', async () => {
    const { posts, onUploaded, result, start } = setup();
    await start();

    act(() => posts[0].progress(30));
    expect(result.current.upload).toMatchObject({ progress: 30, previewUrl: 'blob:preview' });
    act(() => posts[0].answer(204));

    await waitFor(() => expect(onUploaded).toHaveBeenCalledWith('a1'));
    await waitFor(() => expect(result.current.upload).toBeNull());
  });

  it('cancels without an error', async () => {
    const { posts, onUploaded, result, start } = setup();
    await start();

    act(() => result.current.upload?.cancel());

    expect(result.current.upload).toBeNull();
    expect(posts[0].aborted).toBe(true);
    expect(onUploaded).not.toHaveBeenCalled();
    expect(screen.queryByText(/editor\.upload\.errors/)).not.toBeInTheDocument();
  });

  it('offers Retry when the connection drops', async () => {
    const { posts, start } = setup();
    await start();
    act(() => posts[0].fail());
    expect(await screen.findByText('editor.upload.errors.network')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'editor.upload.retry' }));

    await waitFor(() => expect(posts).toHaveLength(2));
  });
});
