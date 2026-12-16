"use client";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CheckCircle } from "lucide-react";
import type { Pergunta } from "./types";

type Props = {
  pergunta: Pergunta;
  index: number;
  onSelectOption: (opcaoId: string) => void;
  disabled?: boolean;
};

export function QuizQuestion({ pergunta, index, onSelectOption, disabled = false }: Props) {
  const titleId = `question-${pergunta.id}`;
  return (
    <section className="td-panel">
      <header className="flex items-start gap-3 border-b p-4 sm:p-5">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent font-bold text-accent-foreground" aria-hidden>{index + 1}</span>
        <h3 id={titleId} className="min-w-0 flex-1 break-words text-xl font-semibold leading-snug">{pergunta.texto}</h3>
        {pergunta.respostaSelecionada && <CheckCircle className="mt-1 size-5 shrink-0 text-primary" aria-label="Resposta registrada" />}
      </header>
      <RadioGroup aria-labelledby={titleId} value={pergunta.respostaSelecionada || ""} onValueChange={onSelectOption} disabled={disabled} className="gap-3 p-4 sm:p-5">
        {pergunta.opcoes.map((opcao, optionIndex) => {
          const id = `${pergunta.id}-${opcao.id}`;
          const selected = pergunta.respostaSelecionada === opcao.id;
          return (
            <label key={opcao.id} htmlFor={id} className={`flex min-h-12 items-center gap-3 rounded-md border px-3 py-2 focus-within:ring-2 focus-within:ring-ring ${selected ? "border-primary bg-accent text-accent-foreground" : "border-border bg-card"} ${disabled ? "" : "cursor-pointer hover:bg-accent hover:text-accent-foreground"}`}>
              <RadioGroupItem id={id} value={opcao.id} className="size-5 shrink-0" />
              <span className="select-none text-sm font-bold text-muted-foreground" aria-hidden>{String.fromCharCode(65 + optionIndex)}</span>
              <span className="min-w-0 flex-1 break-words">{opcao.texto}</span>
            </label>
          );
        })}
      </RadioGroup>
    </section>
  );
}
