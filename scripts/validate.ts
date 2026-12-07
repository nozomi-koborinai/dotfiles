import { parse as parseToml } from "@std/toml";
import { parse as parseYamlDocument, parseAll as parseYaml } from "@std/yaml";

const ROOT = new URL("../", import.meta.url);
const MARKDOWN_LINK = /!?\[[^\]]*]\(([^)]+)\)/g;
const SKILL_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const YAML_FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const FORBIDDEN_IMAGE_EXTENSIONS = new Set([
  ".avif",
  ".bmp",
  ".gif",
  ".ico",
  ".jpeg",
  ".jpg",
  ".png",
  ".tif",
  ".tiff",
  ".webp",
]);
const FORBIDDEN_EXPORT_EXTENSIONS = new Set([".rayconfig"]);
const UPPERCASE_ALLOWED_NAMES = new Set([
  "AGENTS.md",
  "Brewfile",
  "CLAUDE.md",
  "LICENSE",
  "README.md",
  "SKILL.md",
]);
const MACOS_HOME_PATH =
  /(?<=^|[\s"'`=:(,[{!|&<>]|(?:^|[^A-Za-z0-9_./])[Ff][Ii][Ll][Ee]:\/\/(?:localhost)?|\$\{(?:[A-Za-z_][A-Za-z0-9_]*(?:\[[^\]}\s]+\])?|[0-9]+|[*@])(?::?[-=+?]|##?|%%?)|(?:^|\s)#)(\/Users\/([A-Za-z0-9_](?:[A-Za-z0-9._-]*[A-Za-z0-9_-])?)(?:\/|(?=[\s"'`):;}\]><,=?!#|&\\]|\.(?!\w)|$)))/g;
const MODIFIER_ALIASES: Record<string, string> = {
  ctrl: "ctrl",
  control: "ctrl",
  cmd: "cmd",
  command: "cmd",
  super: "cmd",
  alt: "alt",
  opt: "alt",
  option: "alt",
  shift: "shift",
};
const KEY_ALIASES: Record<string, string> = {
  esc: "escape",
  enter: "return",
};
const STRUCTURED_LOADERS: Record<string, (text: string) => unknown> = {
  ".json": JSON.parse,
  ".toml": parseToml,
  ".yaml": parseYaml,
  ".yml": parseYaml,
};

async function* repositoryFiles(directory = ROOT): AsyncGenerator<URL> {
  for await (const entry of Deno.readDir(directory)) {
    if (entry.name === ".git") continue;

    const suffix = entry.isDirectory ? "/" : "";
    const url = new URL(
      `${encodeURIComponent(entry.name)}${suffix}`,
      directory,
    );
    if (entry.isDirectory) {
      yield* repositoryFiles(url);
    } else if (entry.isFile) {
      yield url;
    }
  }
}

function relativePath(url: URL): string {
  return decodeURIComponent(url.pathname.slice(ROOT.pathname.length));
}

function extension(url: URL): string {
  return url.pathname.match(/\.[^.\/]+$/)?.[0].toLowerCase() ?? "";
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function validateStructuredFiles(errors: string[]): Promise<number> {
  let checked = 0;

  for await (const file of repositoryFiles()) {
    const loader = STRUCTURED_LOADERS[extension(file)];
    if (!loader) continue;

    checked += 1;
    try {
      loader(await Deno.readTextFile(file));
    } catch (error) {
      errors.push(`${relativePath(file)}: ${errorMessage(error)}`);
    }
  }

  return checked;
}

function localLinkUrl(markdown: URL, rawTarget: string): URL | undefined {
  let target = rawTarget.trim();
  if (target.startsWith("<") && target.endsWith(">")) {
    target = target.slice(1, -1);
  } else {
    target = target.split(/\s+/, 1)[0];
  }

  if (!target || target.startsWith("#")) return;

  const url = new URL(target, markdown);
  return url.protocol === "file:" ? url : undefined;
}

async function statOrUndefined(url: URL): Promise<Deno.FileInfo | undefined> {
  try {
    return await Deno.stat(url);
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) return undefined;
    throw error;
  }
}

async function exists(url: URL): Promise<boolean> {
  return (await statOrUndefined(url)) !== undefined;
}

async function validateMarkdownLinks(errors: string[]): Promise<number> {
  let checked = 0;

  for await (const markdown of repositoryFiles()) {
    if (extension(markdown) !== ".md") continue;

    const text = await Deno.readTextFile(markdown);
    for (const match of text.matchAll(MARKDOWN_LINK)) {
      const target = localLinkUrl(markdown, match[1]);
      if (!target) continue;

      checked += 1;
      if (!(await exists(target))) {
        errors.push(
          `${relativePath(markdown)}: missing local link ${
            JSON.stringify(match[1])
          }`,
        );
      }
    }
  }

  return checked;
}

async function validateAgentInstructions(errors: string[]): Promise<void> {
  const agents = new URL("AGENTS.md", ROOT);
  const claude = new URL("CLAUDE.md", ROOT);

  if (!(await exists(agents))) {
    errors.push("AGENTS.md: canonical agent instructions are missing");
  } else if ((await Deno.stat(agents)).size > 32 * 1024) {
    errors.push("AGENTS.md: exceeds Codex's default 32 KiB instruction limit");
  }

  if (
    !(await exists(claude)) ||
    (await Deno.readTextFile(claude)).trim() !== "@AGENTS.md"
  ) {
    errors.push("CLAUDE.md: expected the single adapter line '@AGENTS.md'");
  }
}

async function validateSkills(errors: string[]): Promise<number> {
  const skillsDir = new URL("configs/skills/", ROOT);
  if (!(await exists(skillsDir))) return 0;

  const readme = new URL("README.md", ROOT);
  const readmeTargets = new Set<string>();
  if (await exists(readme)) {
    const readmeText = await Deno.readTextFile(readme);
    for (const match of readmeText.matchAll(MARKDOWN_LINK)) {
      const target = localLinkUrl(readme, match[1]);
      if (target) readmeTargets.add(target.pathname);
    }
  }

  let checked = 0;
  for await (const entry of Deno.readDir(skillsDir)) {
    if (!entry.isDirectory) {
      errors.push(
        `configs/skills/${entry.name}: move shared skills into configs/skills/<skill-name>/SKILL.md`,
      );
      continue;
    }

    checked += 1;
    const skillPath = `configs/skills/${entry.name}/SKILL.md`;
    const skillUrl = new URL(
      `${encodeURIComponent(entry.name)}/SKILL.md`,
      skillsDir,
    );

    if (!SKILL_NAME.test(entry.name)) {
      errors.push(
        `configs/skills/${entry.name}: skill directory must use lowercase hyphenated names (a-z, 0-9, '-')`,
      );
    }

    if (!(await exists(skillUrl))) {
      errors.push(`configs/skills/${entry.name}: missing SKILL.md`);
      continue;
    }

    const text = await Deno.readTextFile(skillUrl);
    const frontmatterMatch = text.match(YAML_FRONTMATTER);
    if (!frontmatterMatch) {
      errors.push(
        `${skillPath}: missing YAML frontmatter with name and description`,
      );
    } else {
      try {
        const parsed = parseYamlDocument(frontmatterMatch[1]);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          errors.push(`${skillPath}: YAML frontmatter must be a mapping`);
        } else {
          const { name, description } = parsed as Record<string, unknown>;
          if (name !== entry.name) {
            errors.push(
              `${skillPath}: frontmatter name ${
                JSON.stringify(name)
              } must match directory ${JSON.stringify(entry.name)}`,
            );
          }
          if (typeof description !== "string" || description.trim() === "") {
            errors.push(
              `${skillPath}: frontmatter description must be a non-empty string`,
            );
          }
        }
      } catch (error) {
        errors.push(
          `${skillPath}: invalid YAML frontmatter: ${errorMessage(error)}`,
        );
      }
    }

    if (!readmeTargets.has(skillUrl.pathname)) {
      errors.push(
        `README.md: missing link to ${skillPath} in Shared Skills`,
      );
    }
  }

  return checked;
}

export function findMacosHomePath(text: string): string | undefined {
  for (const match of text.matchAll(MACOS_HOME_PATH)) {
    if (match[2] === "Shared") continue;
    return match[1];
  }
  return undefined;
}

function isShellScript(rel: string): boolean {
  return rel === "setup.sh" || rel === "lib.sh" || rel === "configs/zshrc" ||
    rel.startsWith("bin/");
}

function isNpmGlobalInstall(line: string): boolean {
  const code = line.replace(/#.*$/, "");
  return /\bnpm["']?\s+/.test(code) &&
    /\s(?:install|i)(?:\s|$)/.test(code) &&
    /\s(?:-g|--global)(?:\s|$)/.test(code);
}

async function validateRepositoryHygiene(errors: string[]): Promise<number> {
  let checked = 0;

  for await (const file of repositoryFiles()) {
    checked += 1;
    const rel = relativePath(file);
    const ext = extension(file);

    const segments = rel.split("/");
    for (let i = 0; i < segments.length; i += 1) {
      const segment = segments[i];
      const isAllowedLeaf = i === segments.length - 1 &&
        UPPERCASE_ALLOWED_NAMES.has(segment);
      if (segment !== segment.toLowerCase() && !isAllowedLeaf) {
        errors.push(
          `${rel}: use lowercase file and directory names (rename ${
            JSON.stringify(segment)
          } to ${JSON.stringify(segment.toLowerCase())})`,
        );
      }
    }

    if (FORBIDDEN_IMAGE_EXTENSIONS.has(ext)) {
      errors.push(
        `${rel}: do not commit image binaries; host README images with a GitHub user-attachments URL`,
      );
      continue;
    }

    if (FORBIDDEN_EXPORT_EXTENSIONS.has(ext)) {
      errors.push(
        `${rel}: do not commit encrypted exports; keep them outside the repository`,
      );
      continue;
    }

    const text = await Deno.readTextFile(file);
    const homePath = findMacosHomePath(text);
    if (homePath) {
      errors.push(
        `${rel}: avoid hardcoded user home path ${
          JSON.stringify(homePath)
        }; use $HOME instead`,
      );
    }

    if (isShellScript(rel)) {
      const lines = text.split(/\r?\n/);
      for (let i = 0; i < lines.length; i += 1) {
        if (isNpmGlobalInstall(lines[i])) {
          errors.push(
            `${rel}:${
              i + 1
            }: do not use 'npm install -g'; declare global npm CLIs as an npm: tool in configs/mise/config.toml`,
          );
        }
      }
    }
  }

  return checked;
}

async function validateReadmePaths(errors: string[]): Promise<number> {
  const readme = new URL("README.md", ROOT);
  if (!(await exists(readme))) return 0;

  const topLevelDirs = new Set<string>();
  for await (const entry of Deno.readDir(ROOT)) {
    if (entry.name !== ".git" && entry.isDirectory) {
      topLevelDirs.add(entry.name);
    }
  }

  const lines = (await Deno.readTextFile(readme)).split(/\r?\n/);
  let checked = 0;
  let inFence = false;
  let inTree = false;
  const treeStack: string[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const lineNumber = i + 1;

    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      inTree = false;
      treeStack.length = 0;
      continue;
    }

    if (inFence) {
      if (line.trim() === ".") {
        inTree = true;
        treeStack.length = 0;
        continue;
      }
      if (!inTree) continue;

      const treeMatch = line.match(/^([│ ]*)(├── |└── )([^\s#]+)/);
      if (!treeMatch) continue;

      const depth = Math.floor(treeMatch[1].length / 4);
      const raw = treeMatch[3];
      const expectsDir = raw.endsWith("/");
      const segment = expectsDir ? raw.slice(0, -1) : raw;
      treeStack.length = depth;
      treeStack.push(segment);

      const rel = treeStack.join("/");
      if (rel.includes("..")) continue;

      checked += 1;
      const info = await statOrUndefined(new URL(rel, ROOT));
      if (!info) {
        errors.push(
          `README.md:${lineNumber}: repository structure entry ${
            JSON.stringify(rel + (expectsDir ? "/" : ""))
          } does not exist`,
        );
      } else if (expectsDir && !info.isDirectory) {
        errors.push(
          `README.md:${lineNumber}: repository structure entry ${
            JSON.stringify(`${rel}/`)
          } is not a directory`,
        );
      }
      continue;
    }

    const prose = line
      .replace(/https?:\/\/[^\s)>]+/g, " ")
      .replace(/]\([^)]*\)/g, "]");

    for (
      const match of prose.matchAll(
        /(?:^|[\s(\[`'"|])((?:\.\/)?[^\s`'"()[\]|]+)/g,
      )
    ) {
      const raw = match[1].replace(/[.,;:!?]+$/, "");
      if (
        !raw ||
        raw.includes("<") ||
        raw.includes(">") ||
        raw.includes("*") ||
        raw.includes("..")
      ) {
        continue;
      }

      const explicitRelative = raw.startsWith("./");
      const normalized = explicitRelative ? raw.slice(2) : raw;
      const firstSegment = normalized.split("/", 1)[0];
      if (
        !explicitRelative &&
        (!normalized.includes("/") || !topLevelDirs.has(firstSegment))
      ) {
        continue;
      }

      const expectsDir = normalized.endsWith("/");
      const rel = expectsDir ? normalized.slice(0, -1) : normalized;
      if (!rel) continue;

      checked += 1;
      const info = await statOrUndefined(new URL(rel, ROOT));
      if (!info) {
        errors.push(
          `README.md:${lineNumber}: referenced path ${
            JSON.stringify(raw)
          } does not exist`,
        );
      } else if (expectsDir && !info.isDirectory) {
        errors.push(
          `README.md:${lineNumber}: referenced directory ${
            JSON.stringify(raw)
          } is not a directory`,
        );
      }
    }
  }

  return checked;
}

function normalizeBinding(mods: string[], key: string): string {
  const normalizedMods = mods
    .map((m) => m.trim().toLowerCase())
    .filter((m) => m !== "")
    .map((m) => MODIFIER_ALIASES[m] ?? m)
    .sort();
  const rawKey = key.trim().toLowerCase();
  const normalizedKey = KEY_ALIASES[rawKey] ?? rawKey;
  return [...normalizedMods, normalizedKey].join("+");
}

function normalizeChord(chord: string): string {
  const parts = chord.split("+").map((part) => part.trim()).filter(Boolean);
  const key = parts.pop() ?? "";
  return normalizeBinding(parts, key);
}

function parseLuaMods(raw: string): string[] {
  return Array.from(raw.matchAll(/["']([^"']*)["']/g), (m) => m[1]);
}

function parseLuaTables(code: string): Map<string, string[]> {
  const tables = new Map<string, string[]>();
  const tablePattern =
    /\blocal\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*\{([\s\S]*?)\}/g;
  for (const match of code.matchAll(tablePattern)) {
    const keys: string[] = [];
    for (const entry of match[2].matchAll(/^\s*([A-Za-z0-9_]+)\s*=/gm)) {
      keys.push(entry[1]);
    }
    if (keys.length > 0) {
      tables.set(match[1], keys);
    }
  }
  return tables;
}

async function validateHammerspoonKeybindings(
  errors: string[],
): Promise<number> {
  const readme = new URL("README.md", ROOT);
  const config = new URL("configs/hammerspoon/init.lua", ROOT);
  if (!(await exists(readme)) || !(await exists(config))) return 0;

  const luaText = await Deno.readTextFile(config);
  const code = luaText
    .split(/\r?\n/)
    .map((line) => line.replace(/--.*$/, ""))
    .join("\n");

  const leaderMatch = code.match(
    /\bhs\.hotkey\.bind\(\s*(\{[^}]*\}|["'][^"']*["'])\s*,\s*["']([^"']+)["']\s*,\s*function\s*\(\s*\)\s*leader:enter\(\)/,
  );
  const configuredLeader = leaderMatch
    ? normalizeBinding(parseLuaMods(leaderMatch[1]), leaderMatch[2])
    : undefined;

  const tables = parseLuaTables(code);
  const configured = new Set<string>();
  let activeLoopVar: string | undefined;
  let activeLoopKeys: string[] | undefined;

  for (const line of code.split("\n")) {
    const loopMatch = line.match(
      /\bfor\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s*,\s*[A-Za-z_][A-Za-z0-9_]*)?\s+in\s+pairs\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)\s+do\b/,
    );
    if (loopMatch) {
      activeLoopVar = loopMatch[1];
      activeLoopKeys = tables.get(loopMatch[2]);
    }

    const bindMatch = line.match(
      /\bleader:bind\(\s*(\{[^}]*\}|["'][^"']*["'])\s*,\s*(["']([^"']+)["']|([A-Za-z_][A-Za-z0-9_]*))\s*,/,
    );
    if (!bindMatch) continue;

    const mods = parseLuaMods(bindMatch[1]);
    if (bindMatch[3] !== undefined) {
      configured.add(normalizeBinding(mods, bindMatch[3]));
    } else if (
      bindMatch[4] !== undefined &&
      bindMatch[4] === activeLoopVar &&
      activeLoopKeys
    ) {
      for (const k of activeLoopKeys) {
        configured.add(normalizeBinding(mods, k));
      }
    } else {
      errors.push(
        `configs/hammerspoon/init.lua: unable to resolve dynamic leader:bind key ${
          JSON.stringify(bindMatch[2])
        }`,
      );
    }
  }

  const readmeText = await Deno.readTextFile(readme);
  const detailsMatch = readmeText.match(
    /<details>\s*<summary><strong>Hammerspoon<\/strong>[\s\S]*?<\/details>/,
  );
  if (!detailsMatch) {
    errors.push("README.md: missing Hammerspoon keybindings section");
    return 0;
  }

  const section = detailsMatch[0];
  const summaryLeaderMatch = section.match(
    /<summary>[\s\S]*?<code>([^<]+)<\/code>[\s\S]*?<\/summary>/,
  );
  const documentedLeader = summaryLeaderMatch
    ? normalizeChord(summaryLeaderMatch[1])
    : undefined;
  if (configuredLeader && documentedLeader !== configuredLeader) {
    errors.push(
      `README.md: documented Hammerspoon leader ${
        JSON.stringify(documentedLeader ?? "")
      } does not match ${
        JSON.stringify(configuredLeader)
      } in configs/hammerspoon/init.lua`,
    );
  }

  const documented = new Set<string>();
  for (const row of section.matchAll(/^\|\s*`([^`]+)`\s*\|/gm)) {
    const cell = row[1].trim();
    const parts = cell.split(/\s*(?:→|->)\s*/);
    if (parts.length !== 2) {
      errors.push(
        `README.md: unexpected Hammerspoon keybinding format ${
          JSON.stringify(cell)
        }`,
      );
      continue;
    }

    const rowLeader = normalizeChord(parts[0]);
    if (configuredLeader && rowLeader !== configuredLeader) {
      errors.push(
        `README.md: Hammerspoon keybinding ${
          JSON.stringify(cell)
        } uses leader ${JSON.stringify(rowLeader)} instead of ${
          JSON.stringify(configuredLeader)
        }`,
      );
    }

    const actionTokens = parts[1].split("+");
    const keysPart = actionTokens.pop() ?? "";
    for (const key of keysPart.split("/")) {
      if (key.trim() === "") continue;
      documented.add(normalizeBinding(actionTokens, key));
    }
  }

  for (const binding of documented) {
    if (!configured.has(binding)) {
      errors.push(
        `README.md: documented Hammerspoon binding ${
          JSON.stringify(binding)
        } is not bound in configs/hammerspoon/init.lua`,
      );
    }
  }

  for (const binding of configured) {
    if (!documented.has(binding)) {
      errors.push(
        `README.md: Hammerspoon binding ${
          JSON.stringify(binding)
        } in configs/hammerspoon/init.lua is not documented in README.md`,
      );
    }
  }

  return configured.size;
}

async function main(): Promise<void> {
  const errors: string[] = [];
  const structured = await validateStructuredFiles(errors);
  const skills = await validateSkills(errors);
  const links = await validateMarkdownLinks(errors);
  const readmePaths = await validateReadmePaths(errors);
  const hammerspoonBindings = await validateHammerspoonKeybindings(errors);
  const files = await validateRepositoryHygiene(errors);
  await validateAgentInstructions(errors);

  if (errors.length > 0) {
    console.error("Validation failed:");
    for (const error of errors) console.error(`  - ${error}`);
    Deno.exit(1);
  }

  console.log(
    `Validated ${structured} structured files, ${skills} skills, ${links} local links, ${readmePaths} README paths, ${hammerspoonBindings} Hammerspoon bindings, and ${files} repository files.`,
  );
}

if (import.meta.main) {
  await main();
}
