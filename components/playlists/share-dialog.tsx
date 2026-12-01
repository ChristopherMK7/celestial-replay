"use client";

import { Copy, Share2 } from "lucide-react";
import { useState } from "react";

import { ModalDialog } from "@/components/modal-dialog";
import type { Playlist } from "@/components/playlists/types";

type ShareDialogProps = {
  isSharing: boolean;
  onCancel: () => void;
  onDisable: () => void;
  onEnable: () => void;
  playlist: Playlist;
};

export function ShareDialog({ isSharing, onCancel, onDisable, onEnable, playlist }: ShareDialogProps) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}/share/${playlist.id}` : "";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard indisponível, usuário pode selecionar e copiar manualmente */ }
  };

  return (
    <ModalDialog className="confirm-dialog share-dialog" labelledBy="share-title" onClose={onCancel}>
        <h2 id="share-title">Compartilhar playlist</h2>
        {playlist.isPublic ? <>
          <p>Quem tiver o link pode ver e tocar “{playlist.name}” sem criar conta.</p>
          <div className="share-link-row">
            <label className="sr-only" htmlFor="share-link-input">Link de compartilhamento</label>
            <input id="share-link-input" onFocus={(event) => event.target.select()} readOnly value={url} />
            <button className="secondary-button" onClick={() => void copyLink()} type="button"><Copy aria-hidden="true" size={16} />{copied ? "Copiado" : "Copiar"}</button>
          </div>
          <div>
            <button className="secondary-button" onClick={onCancel} type="button">Fechar</button>
            <button className="danger-button" disabled={isSharing} onClick={onDisable} type="button">{isSharing ? "Parando…" : "Parar de compartilhar"}</button>
          </div>
        </> : <>
          <p>Gera um link público para “{playlist.name}”. Quem tiver o link pode ver e tocar sem criar conta.</p>
          <div>
            <button className="secondary-button" onClick={onCancel} type="button">Cancelar</button>
            <button className="primary-button" disabled={isSharing} onClick={onEnable} type="button"><Share2 aria-hidden="true" size={16} />{isSharing ? "Gerando…" : "Gerar link"}</button>
          </div>
        </>}
    </ModalDialog>
  );
}
