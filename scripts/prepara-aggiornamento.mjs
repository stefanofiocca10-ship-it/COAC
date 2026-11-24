import fs from "fs";
import path from "path";

const root = process.cwd();
const out = path.join(root, "aggiornamento");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);

for (const dir of ["src", "scripts"]) {
  fs.cpSync(path.join(root, dir), path.join(out, dir), { recursive: true });
}

for (const file of ["package.json", "package-lock.json", "next.config.ts", "tsconfig.json", "next-env.d.ts", ".gitignore"]) {
  const from = path.join(root, file);
  if (fs.existsSync(from)) fs.copyFileSync(from, path.join(out, file));
}

fs.writeFileSync(
  path.join(out, "LEGGIMI.txt"),
    [
      "Aggiornamento del programma.",
      "",
      "Copiate sul server le cartelle src e scripts, e i file package.json, package-lock.json, next.config.ts, tsconfig.json.",
      "",
      "Non cancellate e non sovrascrivete la cartella contenuti.",
      "Lì restano testi, avvisi, foto, documenti, messaggi e password degli amministratori.",
      "",
    ].join("\n"),
);

console.log("Pacchetto pronto nella cartella aggiornamento.");
console.log("Contiene src e scripts. Non contiene la cartella contenuti.");
