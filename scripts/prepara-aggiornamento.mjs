import fs from "fs";
import path from "path";

const root = process.cwd();
const out = path.join(root, "aggiornamento");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);

for (const dir of ["app", "components", "lib", "scripts"]) {
  fs.cpSync(path.join(root, dir), path.join(out, dir), { recursive: true });
}

for (const file of ["package.json", "package-lock.json", "next.config.ts", "tsconfig.json", "next-env.d.ts", ".gitignore"]) {
  const from = path.join(root, file);
  if (fs.existsSync(from)) fs.copyFileSync(from, path.join(out, file));
}

fs.writeFileSync(
  path.join(out, "LEGGIMI.txt"),
  [
    "Aggiornamento del sito.",
    "",
    "Copiate queste cartelle dentro il sito che è già sul server.",
    "Non cancellate la cartella data.",
    "Lì restano testi, avvisi, foto, documenti, messaggi e password messi dagli amministratori.",
    "",
  ].join("\n"),
);

console.log("Pacchetto pronto nella cartella aggiornamento.");
console.log("Non include testi, avvisi, foto né password.");
