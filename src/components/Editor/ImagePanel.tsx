import { FilePanelController, type FilePanelProps, useBlockNoteEditor } from '@blocknote/react';
import { faUpload } from '@fortawesome/free-solid-svg-icons';
import { Button, Icon } from '@vulh/dsys';
import { useRef, useState } from 'react';

import { IMAGE_ACCEPT } from '~/constants/upload';
import { useTranslation } from '~/hooks/useTranslation';

import { type EditorPartialBlock, schema } from './schema';

function Panel({ blockId }: FilePanelProps) {
  const { t } = useTranslation();
  const editor = useBlockNoteEditor(schema);
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File | undefined) => {
    if (!file || !editor.uploadFile) return;
    setUploading(true);
    try {
      const image = await editor.uploadFile(file, blockId);
      if (editor.getBlock(blockId)) editor.updateBlock(blockId, image as EditorPartialBlock);
    } catch {
      // `uploadFile` has already said why; the block stays empty, to try again.
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-lg bg-popover p-2 text-popover-foreground shadow-[var(--overlay-shadow)]">
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        hidden
        onChange={(event) => {
          void upload(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      <Button variant="secondary" size="sm" loading={uploading} onClick={() => inputRef.current?.click()}>
        <Icon icon={faUpload} />
        {t(uploading ? 'editor.image.uploading' : 'editor.image.upload')}
      </Button>
    </div>
  );
}

/** Opens under an empty image block. */
export function ImagePanel() {
  return <FilePanelController filePanel={Panel} />;
}
