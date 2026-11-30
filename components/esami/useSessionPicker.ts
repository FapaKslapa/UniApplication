import { useState } from "react";
import type { Appello } from "@/lib/exams/group";
import { sessionOf } from "@/lib/exams/session";

const OTHER = "Altre";

const labelOf = (appello: Appello) => sessionOf(appello.date) ?? OTHER;

function shortLabel(label: string, all: string[]) {
  const [, name = label, year] = label.split(" ");
  const repeated = all.filter((other) => other.split(" ")[1] === name);
  const text = name.charAt(0).toUpperCase() + name.slice(1);
  return repeated.length > 1 ? `${text} ${year}` : text;
}

export function useSessionPicker(appelli: Appello[]) {
  const [picked, setSession] = useState<string | null>(null);
  const sorted = [...appelli].sort((a, b) => a.date.localeCompare(b.date));
  const labels = [...new Set(sorted.map(labelOf))];
  const session =
    picked && labels.includes(picked)
      ? picked
      : (labels.find((label) => label !== OTHER) ?? OTHER);

  return {
    session,
    setSession,
    options: labels.map((value) => ({
      value,
      label: shortLabel(value, labels),
    })),
    inSession: (list: Appello[]) =>
      list.filter((appello) => labelOf(appello) === session),
  };
}
