import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { clearAssetUrls } from '~/services/assetUrls';
import { type GraphqlHandler, mockGraphql } from '~/test/graphql';
import { renderWithProviders } from '~/test/renderWithProviders';
import { makeImage, makeUploadHandlers, mockUploads } from '~/test/upload';

import { ImageBlock, type ImageProps } from '.';

const EMPTY: ImageProps = { url: '', name: '', caption: '' };
const UPLOADED: ImageProps = { url: 'notiq-asset://a9', name: 'old.png', caption: 'Old', width: 800, height: 400 };

let blockCount = 0;

const renderBlock = (
  image: Partial<ImageProps> = {},
  { readOnly = false, handlers = {} }: { readOnly?: boolean; handlers?: Record<string, GraphqlHandler> } = {},
) => {
  blockCount += 1; // uploads are kept per block id
  const blockId = `b${blockCount}`;
  const posts = mockUploads();
  const requests = mockGraphql({ ...makeUploadHandlers(), ...handlers });
  const onChange = vi.fn();
  const onRemove = vi.fn();

  function Harness() {
    const [value, setValue] = useState<ImageProps>({ ...EMPTY, ...image });
    return (
      <ImageBlock
        blockId={blockId}
        pageId="p1"
        image={value}
        readOnly={readOnly}
        onRemove={onRemove}
        onChange={(changes) => {
          onChange(changes);
          setValue((current) => ({ ...current, ...changes }));
        }}
      />
    );
  }

  renderWithProviders(<Harness />);
  return { posts, requests, onChange, onRemove };
};

const button = (key: string) => screen.getByRole('button', { name: `editor.upload.${key}` });

const pasteFile = async (file: File) => {
  await userEvent.click(button('add'));
  fireEvent.paste(await screen.findByRole('dialog'), { clipboardData: { files: [file] } });
};

describe('ImageBlock', () => {
  beforeEach(clearAssetUrls);

  it('uploads a pasted image and stores its asset, never a URL that expires', async () => {
    const { posts, onChange } = renderBlock();
    await pasteFile(makeImage());
    await waitFor(() => expect(posts).toHaveLength(1));

    act(() => posts[0].progress(62));
    expect(screen.getByRole('progressbar', { name: 'editor.upload.progress' })).toHaveAttribute('aria-valuenow', '62');
    expect(screen.getByText('62%')).toBeInTheDocument();

    act(() => posts[0].answer(204));

    await waitFor(() =>
      expect(screen.getByRole('presentation')).toHaveAttribute('src', 'https://s3.test/a1?signature'),
    );
    expect(screen.getByRole('status')).toHaveTextContent('editor.upload.uploaded');
    expect(onChange.mock.calls).toEqual([[{ url: 'notiq-asset://a1', name: 'photo.png', width: 800, height: 400 }]]);
  });

  it('goes back to empty on Cancel', async () => {
    const { posts, onChange } = renderBlock();
    await pasteFile(makeImage());
    await waitFor(() => expect(posts).toHaveLength(1));

    await userEvent.click(button('cancel'));

    expect(button('add')).toBeInTheDocument();
    expect(posts[0].aborted).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('refuses HEIC before any request and offers another file', async () => {
    const { requests, onRemove } = renderBlock();
    await pasteFile(makeImage('IMG_1.heic', ''));

    expect(await screen.findByRole('alert')).toHaveTextContent('editor.upload.errors.heic');
    expect(button('chooseAnother')).toBeInTheDocument();
    expect(requests).toEqual([]);
    expect(URL.createObjectURL).not.toHaveBeenCalled();

    await userEvent.click(button('remove'));
    expect(onRemove).toHaveBeenCalled();
  });

  it('retries after losing the connection, with a new upload', async () => {
    const { posts, requests } = renderBlock();
    await pasteFile(makeImage());
    await waitFor(() => expect(posts).toHaveLength(1));
    act(() => posts[0].fail());
    expect(await screen.findByRole('alert')).toHaveTextContent('editor.upload.errors.network');

    await userEvent.click(button('retry'));
    await waitFor(() => expect(posts).toHaveLength(2));
    act(() => posts[1].answer(204));

    await waitFor(() =>
      expect(screen.getByRole('presentation')).toHaveAttribute('src', 'https://s3.test/a2?signature'),
    );
    expect(requests.filter(({ name }) => name === 'createImageUpload')).toHaveLength(2);
  });

  it('keeps the old image when Replace fails', async () => {
    const { onRemove } = renderBlock(UPLOADED);
    await userEvent.click(button('replace'));
    fireEvent.paste(await screen.findByRole('dialog'), {
      clipboardData: { files: [makeImage('a.svg', 'image/svg+xml')] },
    });
    await screen.findByRole('alert');

    await userEvent.click(button('remove'));

    expect(await screen.findByRole('img', { name: 'Old' })).toBeInTheDocument();
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('embeds https links only', async () => {
    const { onChange } = renderBlock();
    await userEvent.click(button('add'));
    await userEvent.click(await screen.findByRole('tab', { name: 'editor.upload.tabLink' }));
    const input = screen.getByRole('textbox', { name: 'editor.upload.linkLabel' });

    await userEvent.type(input, 'http://example.com/cat.png{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('editor.upload.linkInvalid');
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.clear(input);
    await userEvent.type(input, 'https://example.com/cat.png{Enter}');
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ url: 'https://example.com/cat.png', name: 'cat.png' }),
    );
  });

  it('edits the caption, resizes with the keyboard and deletes', async () => {
    const { onChange, onRemove } = renderBlock(UPLOADED);
    await screen.findByRole('img', { name: 'Old' });

    fireEvent.change(screen.getByRole('textbox', { name: 'editor.upload.caption' }), { target: { value: 'New' } });
    expect(await screen.findByRole('img', { name: 'New' })).toBeInTheDocument();

    fireEvent.keyDown(button('resize'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith({ previewWidth: 96 }); // jsdom has no layout: width 0, up to the minimum

    await userEvent.click(button('delete'));
    expect(onRemove).toHaveBeenCalled();
  });

  it('says so when the image is gone', async () => {
    renderBlock(UPLOADED, { handlers: { assetUrls: () => ({ assetUrls: [] }) } });

    expect(screen.getByTestId('image-skeleton')).toBeInTheDocument();
    expect(await screen.findByText('editor.upload.unavailable')).toBeInTheDocument();
    expect(button('download')).toBeDisabled();
  });

  it('only shows the image and caption when read-only', async () => {
    renderBlock(UPLOADED, { readOnly: true });

    expect(await screen.findByRole('img', { name: 'Old' })).toBeInTheDocument();
    expect(screen.getByText('Old')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
