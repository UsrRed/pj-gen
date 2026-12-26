import type { ReactNode } from 'react';
import { useId } from 'react';
import { cx } from './cx.js';
import { Card } from './Card.js';

export interface SectionProps {
  title: ReactNode;
  description?: ReactNode;
  /** Small actions on the title row (right side). */
  actions?: ReactNode;
  /** Wrap the content in a level-1 Card (default) or leave it on the page. */
  card?: boolean;
  id?: string;
  className?: string;
  children?: ReactNode;
}

/** A titled block: the same section title style everywhere (text-title, bold — clearly above body text). */
export function Section({ title, description, actions, card = true, id, className, children }: SectionProps) {
  const auto = useId();
  const titleId = `${id ?? auto}-title`;
  const head = (
    <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
      {/* basis-60: on a phone the actions drop under the title instead of squeezing it into a narrow column. */}
      <div className="min-w-0 flex-1 basis-60">
        <h2 id={titleId} className="text-title font-bold text-fg">
          {title}
        </h2>
        {/* Help text stays readable on a wide screen: about 70 characters per line at most. */}
        {description && <p className="mt-0.5 max-w-prose text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
  const body = children !== undefined && children !== null && <div className="mt-3">{children}</div>;
  if (!card) {
    return (
      <section id={id} aria-labelledby={titleId} className={cx('scroll-mt-20', className)}>
        {head}
        {body}
      </section>
    );
  }
  return (
    <Card as="section" id={id} aria-labelledby={titleId} className={cx('scroll-mt-20', className)}>
      {head}
      {body}
    </Card>
  );
}
