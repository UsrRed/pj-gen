import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Button, ConfirmDialog, Field, IconButton, Input, StatusBadge, StatusIcon, TabPanel, Tabs, Toast } from '../src/ui/index.js';

afterEach(cleanup);

describe('Button', () => {
  it('busy: disabled, aria-busy, busy label, no click', () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" busy busyLabel="Envoi…" onClick={onClick}>
        Envoyer
      </Button>,
    );
    const b = screen.getByRole('button', { name: 'Envoi…' });
    expect(b).toBeDisabled();
    expect(b).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('disabled: no click; enabled: click goes through, type=button by default', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button disabled onClick={onClick}>
        Go
      </Button>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).not.toHaveBeenCalled();
    rerender(<Button onClick={onClick}>Go</Button>);
    const b = screen.getByRole('button', { name: 'Go' });
    expect(b).toHaveAttribute('type', 'button');
    expect(b).not.toHaveAttribute('aria-busy');
    fireEvent.click(b);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('IconButton takes its accessible name from label', () => {
    render(<IconButton icon="x" label="Fermer" />);
    expect(screen.getByRole('button', { name: 'Fermer' })).toBeInTheDocument();
  });
});

function TabsHarness() {
  const [v, setV] = useState<'a' | 'b' | 'c'>('a');
  return (
    <>
      <Tabs
        label="Sections"
        idPrefix="t"
        value={v}
        onChange={setV}
        tabs={[
          { id: 'a', label: 'Un' },
          { id: 'b', label: 'Deux' },
          { id: 'c', label: 'Trois' },
        ]}
      />
      <TabPanel idPrefix="t" id={v}>
        contenu {v}
      </TabPanel>
    </>
  );
}

describe('Tabs', () => {
  it('exposes tablist / tab / tabpanel roles wired by ids', () => {
    render(<TabsHarness />);
    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeInTheDocument();
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[0]).toHaveAttribute('tabindex', '0');
    expect(tabs[1]).toHaveAttribute('tabindex', '-1');
    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('aria-labelledby', tabs[0].id);
    expect(tabs[0]).toHaveAttribute('aria-controls', panel.id);
  });

  it('arrow keys, Home and End move the selection and the focus', () => {
    render(<TabsHarness />);
    const list = screen.getByRole('tablist');
    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'Deux' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Deux' })).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('contenu b');
    fireEvent.keyDown(list, { key: 'End' });
    expect(screen.getByRole('tab', { name: 'Trois' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'Un' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(list, { key: 'ArrowLeft' });
    expect(screen.getByRole('tab', { name: 'Trois' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(list, { key: 'Home' });
    expect(screen.getByRole('tab', { name: 'Un' })).toHaveAttribute('aria-selected', 'true');
  });
});

describe('ConfirmDialog', () => {
  it('is a labelled modal, focuses cancel first and closes on Escape', () => {
    const onClose = vi.fn();
    render(<ConfirmDialog title="Lancer ?" description="Irréversible." confirmLabel="Lancer" cancelLabel="Revenir" onConfirm={vi.fn()} onClose={onClose} />);
    const dialog = screen.getByRole('alertdialog', { name: 'Lancer ?' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription('Irréversible.');
    expect(screen.getByRole('button', { name: 'Revenir' })).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('traps Tab inside the dialog', () => {
    render(<ConfirmDialog title="T" description="D" confirmLabel="Oui" cancelLabel="Non" onConfirm={vi.fn()} onClose={vi.fn()} />);
    const yes = screen.getByRole('button', { name: 'Oui' });
    const no = screen.getByRole('button', { name: 'Non' });
    yes.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(no).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(yes).toHaveFocus();
  });

  it('makes the rest of the page inert while open, and restores it on close', () => {
    const { container, unmount } = render(<ConfirmDialog title="T" description="D" confirmLabel="Oui" cancelLabel="Non" onConfirm={vi.fn()} onClose={vi.fn()} />);
    const dialog = screen.getByRole('alertdialog');
    expect(container).toHaveAttribute('inert');
    expect(dialog.closest('[inert]')).toBeNull();
    unmount();
    expect(container).not.toHaveAttribute('inert');
  });
});

describe('StatusBadge / StatusIcon', () => {
  it('carries its state as text, with an optional spoken prefix', () => {
    render(<StatusBadge tone="danger" label="Échec" srPrefix="Statut : " />);
    expect(screen.getByText('Échec').textContent).toBe('Statut : Échec');
  });

  it('StatusIcon is spoken (« terminée »), the svg itself is hidden', () => {
    const { container } = render(<StatusIcon state="done" label="terminée" />);
    expect(screen.getByText('terminée')).toHaveClass('sr-only');
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Field and Toast', () => {
  it('Field ties label, hint and error to the control', () => {
    render(<Field label="Adresse" hint="Format URL" error="Invalide">{(p) => <Input {...p} />}</Field>);
    const input = screen.getByLabelText('Adresse');
    expect(input).toHaveAccessibleDescription('Format URL Invalide');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('Toast keeps a polite live region mounted even when empty', () => {
    const { rerender } = render(<Toast />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
    rerender(<Toast message="Relance prise en compte" />);
    expect(screen.getByRole('status')).toHaveTextContent('Relance prise en compte');
  });
});
