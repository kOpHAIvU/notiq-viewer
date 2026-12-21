type ProgressListener = (event: { lengthComputable: boolean; loaded: number; total: number }) => void;

/** A POST to S3 that stays open until the test answers it. */
export class FakeXhr {
  public static readonly requests: FakeXhr[] = [];

  public upload: { onprogress?: ProgressListener } = {};

  public onload?: () => void;

  public onerror?: () => void;

  public onabort?: () => void;

  public onloadend?: () => void;

  public status = 0;

  public responseText = '';

  public url = '';

  public body = new FormData();

  public aborted = false;

  public open(_method: string, url: string) {
    this.url = url;
  }

  public send(body: FormData) {
    this.body = body;
    FakeXhr.requests.push(this);
  }

  public abort() {
    this.aborted = true;
    this.onabort?.();
    this.onloadend?.();
  }

  public progress(percent: number) {
    this.upload.onprogress?.({ lengthComputable: true, loaded: percent, total: 100 });
  }

  public answer(status: number, responseText = '') {
    this.status = status;
    this.responseText = responseText;
    this.onload?.();
    this.onloadend?.();
  }

  public fail() {
    this.onerror?.();
    this.onloadend?.();
  }
}

/** Replaces the browser's XHR and object URLs. Returns the POSTs sent to S3, in order. */
export function mockUploads() {
  FakeXhr.requests.length = 0;
  vi.stubGlobal('XMLHttpRequest', FakeXhr);
  URL.createObjectURL = vi.fn(() => 'blob:preview');
  URL.revokeObjectURL = vi.fn();
  return FakeXhr.requests;
}

export const makeImage = (name = 'photo.png', type = 'image/png', size = 2048) => {
  const file = new File(['x'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

let uploadCount = 0;

/** The backend's side of an upload that works: assets `a1`, `a2`… */
export const makeUploadHandlers = () => {
  uploadCount = 0;
  return {
    createImageUpload: () => {
      uploadCount += 1;
      return {
        createImageUpload: {
          __typename: 'ImageUpload',
          uploadId: `a${uploadCount}`,
          url: 'https://s3.test/bucket',
          fields: { key: `u/1/${uploadCount}`, policy: 'signed' },
        },
      };
    },
    completeImageUpload: ({ uploadId }: Record<string, unknown>) => ({
      completeImageUpload: { __typename: 'Asset', id: uploadId, width: 800, height: 400 },
    }),
    assetUrls: ({ ids }: Record<string, unknown>) => ({
      assetUrls: (ids as string[]).map((id) => ({
        __typename: 'AssetUrl',
        id,
        url: `https://s3.test/${id}?signature`,
        expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
      })),
    }),
  };
};
