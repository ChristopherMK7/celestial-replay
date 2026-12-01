"use client";

import { type MouseEvent, type ReactNode, useLayoutEffect, useRef } from "react";

type ModalDialogProps = {
  children: ReactNode;
  className: string;
  labelledBy: string;
  onClose: () => void;
  role?: "alertdialog";
};

// <dialog> nativo com showModal(): prende o foco, fecha com Esc e devolve o foco a quem abriu.
export function ModalDialog({ children, className, labelledBy, onClose, role }: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      dialog?.close();
      trigger?.focus();
    };
  }, []);

  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    const isOutside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
    if (isOutside) onClose();
  };

  return <dialog
    aria-labelledby={labelledBy}
    className={`modal-dialog ${className}`}
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={closeOnBackdrop}
    ref={dialogRef}
    role={role}
  >
    {children}
  </dialog>;
}
