import { button, ErrorNote, Modal } from './ui';
import { useSubmit } from './useSubmit';

interface Props {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onClose }: Props) {
  const { submit, pending, error } = useSubmit(onConfirm);
  return (
    <Modal title={title} onClose={onClose}>
      <p className="mb-4 text-stone-600">{message}</p>
      <ErrorNote message={error} />
      <div className="mt-4 flex justify-end gap-3">
        <button type="button" className={button.secondary} onClick={onClose}>Keep it</button>
        <button type="button" className={button.danger} disabled={pending} onClick={() => submit()}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}
