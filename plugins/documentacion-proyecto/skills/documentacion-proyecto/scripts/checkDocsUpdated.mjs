// Hook Stop de Claude Code: si hay cambios sin confirmar que afectan a la
// documentación y no se ha tocado ningún documento, pide a Claude que la revise.
// Avisa una sola vez por conjunto de cambios y nunca bloquea dos veces seguidas.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

// Manifiestos y configuración cuyo cambio suele afectar a comandos, entorno o despliegue.
const CONFIG_FILES = [
  // Node / web
  /^package\.json$/,
  /^tsconfig.*\.json$/,
  /^eslint\.config\.m?js$/,
  /^(next|astro|vite)\.config\.\w+$/,
  /^\.nvmrc$/,
  // Python, .NET, Go
  /^pyproject\.toml$/,
  /^requirements.*\.txt$/,
  /\.csproj$/,
  /^go\.mod$/,
  // Entorno, contenedores, infraestructura y CI
  /^\.env\.example$/,
  /^Makefile$/,
  /^Dockerfile/,
  /^(docker-)?compose.*\.ya?ml$/,
  /\.(tf|bicep)$/,
];
const CONFIG_DIRS = [".github/workflows/"];
const DOC_FILES = new Set(["README.md", "AGENTS.md", "CLAUDE.md"]);
const MAX_LISTED = 10;

const readStdin = () => {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
};

const gitStatus = (cwd) => {
  try {
    // core.quotePath=false: rutas con tildes o ñ sin escapar (p. ej. «página.tsx»).
    return execFileSync("git", ["-c", "core.quotePath=false", "status", "--porcelain", "-uall"], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return null; // No es un repo git o git no está disponible.
  }
};

const parseStatus = (output) =>
  output
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const code = line.slice(0, 2);
      const path = line.slice(3).split(" -> ").pop().replace(/^"|"$/g, "");
      return { code, path };
    });

const isDoc = (path) =>
  DOC_FILES.has(basename(path)) || path.startsWith("docs/") || path.includes("/docs/");

const affectsDocs = ({ code, path }) => {
  if (path.startsWith(".claude/")) return false;
  const structural = code === "??" || /[ADR]/.test(code);
  return (
    structural ||
    CONFIG_FILES.some((pattern) => pattern.test(basename(path))) ||
    CONFIG_DIRS.some((dir) => path.startsWith(dir))
  );
};

const input = readStdin();
if (input.stop_hook_active) process.exit(0);

const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const status = gitStatus(projectDir);
if (status === null) process.exit(0);

const changes = parseStatus(status);
if (changes.some(({ path }) => isDoc(path))) process.exit(0);

const relevant = changes.filter(affectsDocs).map(({ code, path }) => `${code.trim()} ${path}`);
if (relevant.length === 0) process.exit(0);

// No repetir el aviso si el conjunto de cambios no ha variado desde el último.
const fingerprint = createHash("sha1").update(relevant.sort().join("\n")).digest("hex");
const stateFile = join(
  tmpdir(),
  `claude-docs-hook-${createHash("sha1").update(projectDir).digest("hex").slice(0, 12)}`,
);
if (existsSync(stateFile) && readFileSync(stateFile, "utf8") === fingerprint) process.exit(0);
writeFileSync(stateFile, fingerprint);

const listed = relevant.slice(0, MAX_LISTED).join("\n  ");
const more = relevant.length > MAX_LISTED ? `\n  … y ${relevant.length - MAX_LISTED} más` : "";
process.stderr.write(
  `Hay cambios que pueden afectar a la documentación y no has tocado README.md, AGENTS.md, CLAUDE.md ni docs/:\n  ${listed}${more}\n` +
    "Revisa si deben actualizarse según la sección «Documentación» de AGENTS.md. " +
    "Si no hace falta, dilo en una línea y termina.\n",
);
process.exit(2);
