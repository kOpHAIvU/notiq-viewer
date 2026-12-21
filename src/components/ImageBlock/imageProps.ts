/** The image block's props in the document. */
export interface ImageProps {
  /** `notiq-asset://<id>`, an embedded `https://` link, or empty while there's no image. */
  url: string;
  /** Original file name, for Download. */
  name: string;
  caption: string;
  /** Width in px after resizing. */
  previewWidth?: number;
  /** The image's own size, when known. Keeps its place while it loads. */
  width?: number;
  height?: number;
}
