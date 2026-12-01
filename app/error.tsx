"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    /* eslint-disable no-console */
    console.error(error);
  }, [error]);

  return (
    <section className="confirm-dialog app-error" role="alert" aria-labelledby="app-error-title">
      <h2 id="app-error-title">Algo deu errado</h2>
      <p>Esta parte da página não carregou. Tente de novo.</p>
      <div><button className="secondary-button" onClick={() => reset()} type="button">Tentar novamente</button></div>
    </section>
  );
}
