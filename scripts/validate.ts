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
  /(?:^|[\s"'=:(])(\/Users\/(?!Shared(?:\/|[\s"'`):;]|$))[A-Za-z0-9._-]+(?:\/|(?=[\s"'`):;]|$)))/;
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

async function exists(url: URL): Promise<boolean> {
  try {
    await Deno.stat(url);
    return true;
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) return false;
    throw error;
  }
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
    const homeMatch = text.match(MACOS_HOME_PATH);
    if (homeMatch) {
      errors.push(
        `${rel}: avoid hardcoded user home path ${
          JSON.stringify(homeMatch[1])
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

async function main(): Promise<void> {
  const errors: string[] = [];
  const structured = await validateStructuredFiles(errors);
  const skills = await validateSkills(errors);
  const links = await validateMarkdownLinks(errors);
  const files = await validateRepositoryHygiene(errors);
  await validateAgentInstructions(errors);

  if (errors.length > 0) {
    console.error("Validation failed:");
    for (const error of errors) console.error(`  - ${error}`);
    Deno.exit(1);
  }

  console.log(
    `Validated ${structured} structured files, ${skills} skills, ${links} local links, and ${files} repository files.`,
  );
}

await main();
