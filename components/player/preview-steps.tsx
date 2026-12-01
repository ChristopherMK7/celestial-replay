import { pluralize } from "@/lib/pluralize";

const MAX_DOTS = 12;

// Um ponto por repetição completa: é o que o usuário vai ver quando iniciar.
export function PreviewSteps({ repetitions }: { repetitions: number }) {
  return <div className="preview-steps" role="img" aria-label={`${repetitions} ${pluralize(repetitions, "repetição completa", "repetições completas")} nesta sessão`}>
    {Array.from({ length: Math.min(repetitions, MAX_DOTS) }, (_, step) => <i key={step} />)}
    <span>{repetitions}×</span>
  </div>;
}
