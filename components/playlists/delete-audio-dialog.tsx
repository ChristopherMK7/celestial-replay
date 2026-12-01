import { ModalDialog } from "@/components/modal-dialog";
import type { AudioFile } from "@/hooks/use-audio-library";
import { uploadDisplayNameFromPath } from "@/lib/upload-display";

export function DeleteAudioDialog({ file, onCancel, onConfirm }: { file: AudioFile; onCancel: () => void; onConfirm: () => void }) {
  const name = uploadDisplayNameFromPath(file.pathname);
  return (
    <ModalDialog className="confirm-dialog" labelledBy="delete-audio-title" onClose={onCancel} role="alertdialog">
      <h2 id="delete-audio-title">Apagar áudio?</h2>
      <p>“{name}” será apagado de vez. As playlists que usam esse arquivo deixam de tocá-lo.</p>
      <div>
        <button className="secondary-button" onClick={onCancel} type="button">Cancelar</button>
        <button className="danger-button" onClick={onConfirm} type="button">Apagar áudio</button>
      </div>
    </ModalDialog>
  );
}
