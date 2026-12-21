import { Button, Input, Text } from '@vulh/dsys';
import { useId, useState } from 'react';

import { useTranslation } from '~/hooks/useTranslation';

import { toLink } from './links';

interface LinkFormProps {
  url?: string;
  /** A popover focuses the field by itself. */
  autoFocus?: boolean;
  onSubmit: (url: string) => void;
  onRemove?: () => void;
}

export function LinkForm({ url = '', autoFocus, onSubmit, onRemove }: LinkFormProps) {
  const { t } = useTranslation();
  const errorId = useId();
  const [value, setValue] = useState(url);
  const [invalid, setInvalid] = useState(false);

  const submit = () => {
    const link = toLink(value);
    if (link) onSubmit(link);
    else setInvalid(true);
  };

  return (
    <form
      noValidate
      className="flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-1"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        submit();
      }}
    >
      <div className="flex gap-1">
        <Input
          // eslint-disable-next-line jsx-a11y/no-autofocus -- opened by a click on "Edit link"
          autoFocus={autoFocus}
          type="url"
          value={value}
          aria-label={t('editor.link.url')}
          placeholder="https://"
          aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
          onChange={(event) => {
            setValue(event.target.value);
            setInvalid(false);
          }}
        />
        <Button type="submit" size="sm">
          {t('editor.link.apply')}
        </Button>
        {onRemove && (
          <Button type="button" size="sm" variant="ghost" onClick={onRemove}>
            {t('editor.link.remove')}
          </Button>
        )}
      </div>
      {invalid && (
        <Text id={errorId} role="alert" size="xs" variant="destructive">
          {t('editor.link.invalid')}
        </Text>
      )}
    </form>
  );
}
