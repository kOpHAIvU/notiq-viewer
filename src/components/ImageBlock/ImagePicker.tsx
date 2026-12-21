import {
  Button,
  FilePickerDropzone,
  Input,
  Kbd,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  useFilePicker,
} from '@vulh/dsys';
import { type ReactNode, type SubmitEvent, useId, useState } from 'react';

import { ImageFilePicker } from '~/components/ImageFilePicker';
import { getShortcutLabel } from '~/hooks/useShortcut';
import { useTranslation } from '~/hooks/useTranslation';

function ChooseFileButton() {
  const { t } = useTranslation();
  const { openDialog } = useFilePicker();
  return (
    <Button className="w-full max-md:h-11" onClick={openDialog}>
      {t('editor.upload.choose')}
    </Button>
  );
}

function parseHttpsUrl(text: string): URL | null {
  if (!URL.canParse(text)) return null;
  const url = new URL(text);
  return url.protocol === 'https:' ? url : null;
}

function EmbedForm({ onEmbed }: { onEmbed: (url: string) => void }) {
  const { t } = useTranslation();
  const errorId = useId();
  const [link, setLink] = useState('');
  const [invalid, setInvalid] = useState(false);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const url = parseHttpsUrl(link);
    if (url) onEmbed(url.href);
    else setInvalid(true);
  };

  return (
    <form noValidate className="flex flex-col gap-2" onSubmit={submit}>
      <div className="flex gap-2">
        <Input
          type="url"
          placeholder="https://"
          value={link}
          aria-label={t('editor.upload.linkLabel')}
          aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
          className="max-md:h-11"
          onChange={(event) => {
            setLink(event.currentTarget.value);
            setInvalid(false);
          }}
        />
        <Button type="submit" className="max-md:h-11">
          {t('editor.upload.embed')}
        </Button>
      </div>
      {invalid && (
        <Text id={errorId} role="alert" size="xs" variant="destructive">
          {t('editor.upload.linkInvalid')}
        </Text>
      )}
    </form>
  );
}

interface ImagePickerProps {
  onFile: (file: File) => void;
  onEmbed: (url: string) => void;
  /** The button that opens the picker. */
  children: ReactNode;
}

/** Popover to upload, drop or paste an image, or to link to one. */
export function ImagePicker({ onFile, onEmbed, children }: ImagePickerProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const pickFile = (file: File) => {
    setOpen(false);
    onFile(file);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        align="center"
        className="w-[420px] max-w-[calc(100vw-2rem)] p-0"
        aria-label={t('editor.upload.add')}
        onPaste={(event) => {
          const file = event.clipboardData.files[0];
          if (!file) return;
          event.preventDefault();
          pickFile(file);
        }}
      >
        <Tabs defaultValue="upload" className="gap-0">
          <TabsList className="w-full justify-start px-3 max-md:h-11">
            <TabsTrigger value="upload" className="flex-none">
              {t('editor.upload.tabUpload')}
            </TabsTrigger>
            <TabsTrigger value="link" className="flex-none">
              {t('editor.upload.tabLink')}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="upload" className="flex flex-col gap-2.5 p-3.5">
            <ImageFilePicker onFile={pickFile} className="gap-2.5">
              <ChooseFileButton />
              <FilePickerDropzone className="p-5 text-sm text-muted-foreground">
                <span>
                  {t('editor.upload.dropHint')} <Kbd>{getShortcutLabel({ code: 'KeyV' })}</Kbd>
                </span>
              </FilePickerDropzone>
            </ImageFilePicker>
            <Text size="xs" variant="muted">
              {t('editor.upload.limits')}
            </Text>
          </TabsContent>
          <TabsContent value="link" className="p-3.5">
            <EmbedForm
              onEmbed={(url) => {
                setOpen(false);
                onEmbed(url);
              }}
            />
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}
