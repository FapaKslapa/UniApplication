"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type ChangeEvent, useState } from "react";
import { Input } from "@/components/ui/input";
import { useTRPC } from "@/lib/api";
import { examImportSchema } from "@/lib/exams/schema";

export function AdminExamsView() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [fileError, setFileError] = useState("");
  const importMutation = useMutation(
    trpc.exams.import.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries(trpc.exams.pathFilter()),
    }),
  );

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setFileError("");
    importMutation.reset();
    try {
      const json = JSON.parse(await file.text());
      if (!examImportSchema.safeParse(json).success) throw new Error();
      importMutation.mutate(json);
    } catch {
      setFileError("File non valido: carica il JSON generato dallo script.");
    }
    input.value = "";
  };

  return (
    <div className="flex max-w-xl flex-col gap-3 pb-20">
      <p className="text-sm text-muted-foreground">
        Carica il file appelli-AAAA-MM-GG.json. Sostituisce gli appelli futuri
        dei dipartimenti presenti nel file.
      </p>
      <Input
        type="file"
        accept="application/json,.json"
        aria-label="File degli appelli"
        disabled={importMutation.isPending}
        onChange={upload}
      />
      <p role="status" className="text-sm">
        {fileError}
        {importMutation.isPending && "Importazione in corso…"}
        {importMutation.data &&
          `Importati ${importMutation.data.imported} appelli di ${importMutation.data.departments} dipartimenti.`}
        {importMutation.error?.message}
      </p>
    </div>
  );
}
