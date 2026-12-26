import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PROJECT_SIZES, type ProjectSize } from '@pjgen/shared';
import { api } from '../api/client.js';
import { MODEL_LABELS, SIZE_HINTS, SIZE_LABELS, T } from '../i18n/fr.js';
import { Alert, Button, Dialog, Field, Input, Select, Textarea } from '../ui/index.js';
import { DesignFields, type DesignValue } from './DesignFields.js';

export function NewProjectModal({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [model, setModel] = useState<'default' | 'opus' | 'sonnet' | 'haiku'>('default');
  const [size, setSize] = useState<ProjectSize | 'auto'>('auto');
  const [design, setDesign] = useState<DesignValue>({ designUrl: '', designContent: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const submit = async () => {
    if (!title.trim() || !prompt.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const project = await api.createProject({
        title: title.trim(),
        initialPrompt: prompt.trim(),
        model: model === 'default' ? null : model,
        size: size === 'auto' ? null : size,
        designUrl: design.designUrl.trim() || undefined,
        designContent: design.designContent.trim() || undefined,
      });
      onClose();
      navigate(`/projects/${project.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const missing = !busy && (!title.trim() || !prompt.trim());
  return (
    <Dialog
      title={T.newProject}
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>{T.cancel}</Button>
          <Button
            variant="primary"
            busy={busy}
            busyLabel={T.loading}
            disabled={!title.trim() || !prompt.trim()}
            aria-describedby={missing ? 'new-project-missing' : undefined}
            onClick={() => void submit()}
          >
            {T.create}
          </Button>
        </>
      }
    >
      <Field label={T.createTitle}>{(p) => <Input {...p} data-autofocus value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
      <Field label={T.initialPromptLabel}>
        {(p) => <Textarea {...p} className="min-h-40" placeholder={T.initialPrompt} value={prompt} onChange={(e) => setPrompt(e.target.value)} />}
      </Field>
      <DesignFields value={design} onChange={setDesign} />
      <Field label={T.sizeLabel} hint={size === 'auto' ? T.sizeAutoHint : SIZE_HINTS[size]}>
        {(p) => (
          <Select {...p} value={size} onChange={(e) => setSize(e.target.value as ProjectSize | 'auto')}>
            <option value="auto">{T.sizeAuto}</option>
            {PROJECT_SIZES.map((s) => (
              <option key={s} value={s}>
                {SIZE_LABELS[s]}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label={T.model} hint={T.modelForceHint}>
        {(p) => (
          <Select {...p} value={model} onChange={(e) => setModel(e.target.value as never)}>
            <option value="default">{T.modelDefault}</option>
            {(['opus', 'sonnet', 'haiku'] as const).map((m) => (
              <option key={m} value={m}>
                {MODEL_LABELS[m]}
              </option>
            ))}
          </Select>
        )}
      </Field>
      {error && <Alert tone="danger">{error}</Alert>}
      {missing && (
        <p className="text-caption text-fg-muted sm:text-right" id="new-project-missing">
          {!title.trim() && !prompt.trim() ? T.createMissingBoth : !title.trim() ? T.createMissingTitle : T.createMissingPrompt}
        </p>
      )}
    </Dialog>
  );
}
