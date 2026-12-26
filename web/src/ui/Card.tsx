import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from './cx.js';

export type Surface = 1 | 2;
export type CardPadding = 'none' | 'sm' | 'md';

const LEVEL: Record<Surface, string> = { 1: 'bg-surface-1', 2: 'bg-surface-2' };
const PAD: Record<CardPadding, string> = { none: '', sm: 'p-3', md: 'p-4 sm:p-5' };

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** 1 = panel on the page, 2 = raised block inside a panel (never a card in a card). */
  level?: Surface;
  padding?: CardPadding;
  as?: 'div' | 'section' | 'article' | 'li' | 'nav';
  children?: ReactNode;
}

/** Surface without border: depth comes from the fill. */
export function Card({ level = 1, padding = 'md', as: As = 'div', className, children, ...rest }: CardProps) {
  return (
    <As className={cx('rounded-lg', LEVEL[level], PAD[padding], className)} {...rest}>
      {children}
    </As>
  );
}

/** Class string for a clickable card (links): hover lift + raised shadow. */
export const interactiveCardClass =
  'block rounded-lg bg-surface-1 p-4 sm:p-5 transition-[background-color,box-shadow] duration-150 ease-out hover:bg-surface-2 hover:shadow-raised';

/** Added to a card that waits on the user (« à toi de jouer »): amber edge on the left, never alone —
 *  the card also says what is expected in words. */
export const attentionCardClass = 'border-l-4 border-warning-solid';
