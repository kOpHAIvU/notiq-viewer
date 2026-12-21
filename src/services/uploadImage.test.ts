import { waitFor } from '@testing-library/react';

import { GraphqlFailure, type GraphqlHandler, mockGraphql } from '~/test/graphql';
import { makeImage, makeUploadHandlers, mockUploads } from '~/test/upload';
import { getUploadFailure } from '~/utils/uploadFailure';

import { uploadImage } from './uploadImage';

const setup = (handlers: Record<string, GraphqlHandler> = {}) => ({
  posts: mockUploads(),
  requests: mockGraphql({ ...makeUploadHandlers(), ...handlers }),
});

const upload = (file = makeImage(), controller = new AbortController()) => {
  const onProgress = vi.fn();
  const result = uploadImage({ pageId: 'p1', purpose: 'BLOCK', file, onProgress, signal: controller.signal });
  const failure = result.then(() => null, getUploadFailure);
  return { result, failure, onProgress, controller };
};

describe('uploadImage', () => {
  it('sends the file to S3 last, after the signed fields, then confirms', async () => {
    const { posts, requests } = setup();
    const { result, onProgress } = upload();
    await waitFor(() => expect(posts).toHaveLength(1));

    posts[0].progress(40);
    posts[0].answer(204);

    expect(await result).toMatchObject({ id: 'a1', width: 800, height: 400 });
    expect(onProgress).toHaveBeenCalledWith(40);
    expect(posts[0].url).toBe('https://s3.test/bucket');
    expect([...posts[0].body.keys()]).toEqual(['key', 'policy', 'file']);
    expect(requests).toEqual([
      {
        name: 'createImageUpload',
        variables: {
          input: { pageId: 'p1', purpose: 'BLOCK', fileName: 'photo.png', contentType: 'image/png', size: 2048 },
        },
      },
      { name: 'completeImageUpload', variables: { uploadId: 'a1' } },
    ]);
  });

  it('refuses a bad file without any request', async () => {
    const { requests } = setup();

    expect(await upload(makeImage('a.svg', 'image/svg+xml')).failure).toEqual({ reason: 'typeNotAllowed' });
    expect(requests).toEqual([]);
  });

  it('uploads 3 at a time', async () => {
    const { posts, requests } = setup();
    const uploads = Array.from({ length: 5 }, () => upload());
    await waitFor(() => expect(posts).toHaveLength(3));
    expect(requests).toHaveLength(3);

    posts[0].answer(204);
    await waitFor(() => expect(posts).toHaveLength(4));
    posts[1].fail();
    await waitFor(() => expect(posts).toHaveLength(5));

    posts.slice(2).forEach((post) => post.answer(204));
    const failures = await Promise.all(uploads.map(({ failure }) => failure));
    expect(failures.filter(Boolean)).toEqual([{ reason: 'network' }]);
  });

  it('stops the POST when cancelled, and does not confirm it', async () => {
    const { posts, requests } = setup();
    const { result, controller } = upload();
    await waitFor(() => expect(posts).toHaveLength(1));

    controller.abort();

    await expect(result).rejects.toBe(controller.signal.reason);
    expect(posts[0].aborted).toBe(true);
    expect(requests.map(({ name }) => name)).toEqual(['createImageUpload']);
  });

  it.each([
    [400, '<Error><Code>EntityTooLarge</Code></Error>', 'tooLarge'],
    [403, '<Error><Code>AccessDenied</Code></Error>', 'typeNotAllowed'],
    [403, '<Error><Message>Invalid according to Policy: Policy expired.</Message></Error>', 'failed'],
    [503, '', 'failed'],
  ])('S3 answering %i %s → %s', async (status, body, reason) => {
    const { posts } = setup();
    const { failure } = upload();
    await waitFor(() => expect(posts).toHaveLength(1));

    posts[0].answer(status, body);

    expect(await failure).toEqual({ reason });
  });

  it.each([
    [201, 'pageUnavailable'],
    [202, 'pageUnavailable'],
    [301, 'typeNotAllowed'],
    [302, 'tooLarge'],
    [303, 'failed'],
    [304, 'verify'],
  ])('backend code %i → %s', async (code, reason) => {
    setup({
      createImageUpload: () => {
        throw new GraphqlFailure(code);
      },
    });

    expect(await upload().failure).toEqual({ reason });
  });

  it('says how long to wait after too many uploads', async () => {
    setup({
      createImageUpload: () => {
        throw new GraphqlFailure(305, { retryAfterSeconds: 90 });
      },
    });

    expect(await upload().failure).toEqual({ reason: 'rateLimited', retryAfterSeconds: 90 });
  });
});
