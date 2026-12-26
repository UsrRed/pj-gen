import { useState } from 'react';
import { T } from '../i18n/fr.js';
import { Icon, Input, Textarea } from '../ui/index.js';

export interface DesignValue {
  designUrl: string;
  designContent: string;
}

/** Collapsible mockup hand-off fields (e.g. an export from Claude Design — claude.ai/design). */
export function DesignFields({ value, onChange }: { value: DesignValue; onChange: (v: DesignValue) => void }) {
  const [open, setOpen] = useState(Boolean(value.designUrl || value.designContent));
  return (
    <div className="rounded-md bg-surface-1">
      <button
        type="button"
        aria-expanded={open}
        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-md px-3 text-left text-fg-soft hover:bg-surface-3"
        onClick={() => setOpen(!open)}
      >
        <span>{T.designSection}</span>
        <Icon name={open ? 'chevron-down' : 'chevron-right'} className="text-fg-muted" />
      </button>
      {open && (
        <div className="space-y-2 px-3 pb-3">
          <p className="text-caption text-fg-muted">{T.designHint}</p>
          <Input aria-label={T.designUrlPlaceholder} placeholder={T.designUrlPlaceholder} value={value.designUrl} onChange={(e) => onChange({ ...value, designUrl: e.target.value })} />
          <Textarea
            className="min-h-28 font-mono"
            aria-label={T.designContentPlaceholder}
            placeholder={T.designContentPlaceholder}
            value={value.designContent}
            onChange={(e) => onChange({ ...value, designContent: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}
