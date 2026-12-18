'use client';

import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { Icon, InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@vulh/dsys';
import { type ComponentProps, useState } from 'react';

import { useTranslation } from '~/hooks/useTranslation';

type PasswordInputProps = Omit<ComponentProps<'input'>, 'type'>;

/** Password field with a show/hide toggle, built from dsys's InputGroup. */
export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const toggleLabel = t(visible ? 'accessibility.hidePassword' : 'accessibility.showPassword');

  return (
    <InputGroup className={className}>
      <InputGroupInput type={visible ? 'text' : 'password'} {...props} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          aria-label={toggleLabel}
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
          disabled={props.disabled}
        >
          <Icon icon={visible ? faEyeSlash : faEye} />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
