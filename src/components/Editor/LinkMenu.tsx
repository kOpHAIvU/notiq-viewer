import { LinkToolbarController, type LinkToolbarProps, useBlockNoteEditor } from '@blocknote/react';
import { faArrowUpRightFromSquare, faPen } from '@fortawesome/free-solid-svg-icons';
import { Button, Icon } from '@vulh/dsys';
import { useState } from 'react';

import { useTranslation } from '~/hooks/useTranslation';

import { LinkForm } from './LinkForm';
import { isAllowedLink } from './links';
import { schema } from './schema';

function LinkToolbar({ url, text, range, setToolbarOpen, setToolbarPositionFrozen }: LinkToolbarProps) {
  const { t } = useTranslation();
  const editor = useBlockNoteEditor(schema);
  const [editing, setEditing] = useState(false);
  const close = () => {
    setToolbarPositionFrozen?.(false);
    setToolbarOpen?.(false);
    editor.focus();
  };

  return (
    <div className="flex items-center gap-1 rounded-lg bg-popover p-1 text-popover-foreground shadow-[var(--overlay-shadow)]">
      {editing ? (
        <LinkForm
          // eslint-disable-next-line jsx-a11y/no-autofocus -- opened by a click on "Edit link"
          autoFocus
          url={url}
          onSubmit={(link) => {
            editor.editLink(link, text, range.from);
            close();
          }}
          onRemove={() => {
            editor.deleteLink(range.from);
            close();
          }}
        />
      ) : (
        <>
          {isAllowedLink(url) && (
            <Button asChild variant="ghost" size="sm" className="max-w-60">
              <a href={url} target="_blank" rel="noopener noreferrer">
                <Icon icon={faArrowUpRightFromSquare} />
                <span className="truncate">{url}</span>
              </a>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t('editor.link.edit')}
            onClick={() => {
              setToolbarPositionFrozen?.(true);
              setEditing(true);
            }}
          >
            <Icon icon={faPen} />
          </Button>
        </>
      )}
    </div>
  );
}

/** Shown on a hovered link, or with the cursor in one. */
export function LinkMenu() {
  return <LinkToolbarController linkToolbar={LinkToolbar} />;
}
