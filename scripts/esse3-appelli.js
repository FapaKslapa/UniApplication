(async () => {
  const form = document.querySelector("#formRicercaCds");
  if (!form) throw new Error("Apri prima la Bacheca Appelli");

  const clean = (node) => (node?.textContent ?? "").replace(/\s+/g, " ").trim();
  const itDate = (date) =>
    date.toLocaleDateString("it-IT", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  const from = new Date();
  const to = new Date(from);
  to.setFullYear(to.getFullYear() + 1);
  const since = new Date(from);
  since.setMonth(since.getMonth() - 3);

  const departments = [
    ...form.querySelectorAll("#selectionFacolta option"),
  ].filter((o) => o.value);
  const exams = new Map();

  for (const [index, department] of departments.entries()) {
    const body = new URLSearchParams(new FormData(form));
    const fields = {
      data_da: itDate(since),
      data_a: itDate(to),
      fac_id: department.value,
      cds_id: "",
      ad_id: "",
      docente_id: "",
      btnSubmit: "Avvia Ricerca",
    };
    for (const [key, value] of Object.entries(fields)) body.set(key, value);

    const response = await fetch(form.action, {
      method: "POST",
      body,
      credentials: "same-origin",
    });
    if (!response.ok)
      throw new Error(
        `Fermato: HTTP ${response.status} su ${clean(department)}. Ricarica la pagina e riprova.`,
      );
    const page = new DOMParser().parseFromString(
      await response.text(),
      "text/html",
    );
    if (!page.querySelector("#formRicercaCds, #tabellaAppelli"))
      throw new Error(`Fermato: risposta inattesa su ${clean(department)}`);

    let found = 0;
    for (const row of page.querySelectorAll("#tabellaAppelli tbody tr")) {
      const cells = row.querySelectorAll("td");
      if (cells.length < 6) continue;
      const link = cells[2].querySelector("a");
      const params = new URL(link?.getAttribute("href") ?? "", location.origin)
        .searchParams;
      const [, code = "", name = clean(cells[0])] =
        clean(cells[0]).match(/^\[(.+?)\]\s*(.*)$/) ?? [];
      const [, date, time = "", note = ""] =
        clean(cells[2]).match(/^(\S+)\s*-\s*(\d\d:\d\d)?\s*(.*)$/) ?? [];
      const [enrolFrom, enrolTo] = clean(cells[1]).split(/\s*-\s*/);
      const exam = {
        department: clean(department),
        course: clean(
          page.querySelector(
            `#selectionCds option[value="${params.get("cds_id")}"]`,
          ),
        ),
        code,
        name,
        date,
        time,
        note,
        enrolFrom,
        enrolTo,
        type: clean(cells[3]),
        commission: [...cells[4].childNodes].map(clean).filter(Boolean),
        enrolled: clean(cells[5]),
        adId: params.get("ad_id"),
        appId: params.get("app_id"),
        cdsId: params.get("cds_id"),
      };
      exams.set(JSON.stringify(exam), exam);
      found++;
    }
    console.log(
      `${index + 1}/${departments.length} ${clean(department)}: ${found}`,
    );
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }

  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify([...exams.values()])], {
      type: "application/json",
    }),
  );
  link.download = `appelli-${from.toISOString().slice(0, 10)}.json`;
  link.click();
  console.log(`Scaricati ${exams.size} appelli`);
})();
