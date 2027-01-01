/** Placeholder tone, used only while `src` is empty. */
export type Tone = 'black' | 'dark' | 'mid' | 'light' | 'red';

/** One image or video slot. Leave `src` empty to show a neutral placeholder. */
export interface Media {
  src?: string;
  /** Describe the image for screen readers. */
  alt?: string;
  type?: 'image' | 'video' | 'loop';
  /** width / height, e.g. 16 / 9 */
  ratio: number;
  tone?: Tone;
  /** Text shown while `src` is empty. */
  label?: string;
}

/** Leave `url` empty to show an inactive, dashed button. */
export interface Link {
  label: string;
  url: string;
}

export type Block =
  /** Edge-to-edge media, stacked. */
  | { kind: 'wide'; items: Media[] }
  /** Tall media in a narrower centred column. */
  | { kind: 'column'; items: Media[] }
  /** Full-width video with black space above and below. */
  | { kind: 'video'; item: Media }
  /** Equal columns, tight seams. */
  | { kind: 'grid'; columns: 2 | 3 | 4; items: Media[]; spaced?: boolean }
  /** Rows whose items share one height; widths follow each ratio. */
  | { kind: 'justified'; rows: Media[][] }
  /** Captioned grid on near-black; the last cell holds a logo. */
  | { kind: 'captioned'; items: (Media & { title: string; credit: string })[]; logo?: Media }
  /** Row of small product shots. */
  | { kind: 'lineup'; items: (Media & { title: string })[] }
  | { kind: 'quote'; text: string }
  /** Title strip with a large wordmark. */
  | { kind: 'track'; title: string; subtitle: string; index: string; wordmark: string; tint: string };

export interface Project {
  id: string;
  navLabel: string;
  title: string;
  subtitle?: string;
  description: string;
  /** Technologies used. */
  stack?: string[];
  links?: Link[];
  cover: Media;
  blocks: Block[];
}

export interface WheelCard {
  /** id of the section this card opens */
  target: string;
  label: string;
  media?: Media;
  /** Text printed on the card instead of artwork. */
  text?: { title: string; groups: { heading?: string; lines: string[] }[] };
  variant: 'mark' | 'portrait' | 'orbit' | 'poster' | 'frame';
  tone: Tone;
}
