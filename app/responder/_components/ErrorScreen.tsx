"use client";

import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

type ErrorScreenProps = { title?: string; message?: string; onRetry?: () => void };

export function ErrorScreen({
  title = "Link do quiz incompleto",
  message = "Abra o link completo ou leia novamente o QR Code enviado pelo professor.",
  onRetry,
}: ErrorScreenProps) {
  return (
    <main className="td-activity-surface px-4 py-12">
      <div className="td-panel mx-auto max-w-lg space-y-3 p-6">
        <CircleAlert className="size-6 text-primary" aria-hidden />
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{message}</p>
        {onRetry && <Button onClick={onRetry} variant="outline">Tentar novamente</Button>}
      </div>
    </main>
  );
}
