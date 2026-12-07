# dotfiles

![dotfiles sync: one command to sync your development environment](https://github.com/user-attachments/assets/b1e3a49f-e02f-437c-9bf0-012320b2ccd4)

[![Validate](https://github.com/nozomi-koborinai/dotfiles/actions/workflows/validate.yml/badge.svg)](https://github.com/nozomi-koborinai/dotfiles/actions/workflows/validate.yml)

An opinionated, reproducible development environment for macOS on Apple
silicon. It combines terminal-first editing, AI-assisted development,
declarative workspace layouts, and package management in one repository.

## Core Toolchain

| Area | Tools | Role |
|------|-------|------|
| Terminal & shell | [WezTerm](https://wezterm.org/), [Zsh](https://www.zsh.org/), [Zeno](https://github.com/yuki-yano/zeno.zsh) | Terminal, shell integration, and abbreviations |
| Editor | [Neovim](https://neovim.io/) | Terminal-first editing |
| Workspace | [vde-layout](https://www.npmjs.com/package/vde-layout), [Hammerspoon](https://www.hammerspoon.org/) | Reproducible pane layouts and macOS window management |
| Browser | [Vimium](https://vimium.github.io/) | Chrome keyboard navigation; options live in [`configs/vimium/`](./configs/vimium/) and are pasted into the extension (cannot be symlinked) |
| Keyboard | [Conductor Monokey](https://plotoftheprototype.com/products/monokey), [Karabiner-Elements](https://karabiner-elements.pqrs.org/) | Split keyboard layout (export lives in [`configs/conductor-monokey/`](./configs/conductor-monokey/) and is imported via the configurator) and built-in keyboard management |
| Runtimes | [mise](https://mise.jdx.dev/), [uv](https://docs.astral.sh/uv/), [Go](https://go.dev/), [Rust](https://www.rust-lang.org/), [Dart](https://dart.dev/), [FVM](https://fvm.app/) | Language runtimes and SDKs |
| Containers | [Colima](https://github.com/abiosoft/colima), [Docker](https://www.docker.com/) | Local container runtime and CLI |
| Processes | [process-compose](https://github.com/F1bonacc1/process-compose) | Local multi-process orchestration |
| Cloud & IaC | [Google Cloud CLI](https://cloud.google.com/sdk/gcloud), [Terraform](https://developer.hashicorp.com/terraform), [Open Policy Agent (OPA)](https://www.openpolicyagent.org/) | Cloud development and infrastructure tooling |
| Git | [Git](https://git-scm.com/), [GitHub CLI](https://cli.github.com/), [Lazygit](https://github.com/jesseduffield/lazygit) | Repository and pull request workflows |
| AI development | [Cursor](https://www.cursor.com/), [Claude Code](https://docs.anthropic.com/en/docs/claude-code/overview), [Codex](https://github.com/openai/codex), [Grok Build](https://x.ai/build), [Cursor Local Bridge](https://github.com/nozomi-koborinai/cursor-local-bridge) | IDE and coding agents, local agent runs, shared skills, and MCP servers |

See the [`Brewfile`](./Brewfile) for the complete package list.

## Agent Configuration

Repository guidance is shared across coding agents, while reusable workflows
and tool integrations remain explicit:

- [`AGENTS.md`](./AGENTS.md) is the canonical repository instruction file for
  Cursor and Codex. [`CLAUDE.md`](./CLAUDE.md) imports it for Claude Code.
- Agent skills under [`configs/skills/`](./configs/skills/) are linked into
  both `~/.claude/skills/` and `~/.cursor/skills/`.
- Claude Code plugins, hooks, permissions, and marketplaces are declared in
  [`configs/claude/settings-base.json`](./configs/claude/settings-base.json).
- Cursor always-applied rules under
  [`configs/cursor/rules/`](./configs/cursor/rules/) (currently pstack model
  budget from [`setup-pstack`](https://github.com/cursor/plugins/tree/main/pstack))
  are linked into `~/.cursor/rules/`.
- Machine-local preferences such as model, theme, and effort level remain in
  `~/.claude/settings.json` and are preserved during sync.
- Cursor Local Bridge is installed from the `Brewfile`. Its
  `~/.clb/config.json` holds a webhook URL and signing secret, so it stays
  machine-local and is not managed here.

### Shared Skills

| Skill | Purpose |
|-------|---------|
| [`eli5`](./configs/skills/eli5/SKILL.md) | Build visual explanations for unfamiliar concepts |
| [`readable-gcp-architecture-diagram`](./configs/skills/readable-gcp-architecture-diagram/SKILL.md) | Create customer-facing GCP architecture diagrams with draw.io |
| [`tech-talk-slides`](./configs/skills/tech-talk-slides/SKILL.md) | Write and polish tech-talk slides and speaker notes |
| [`vde-layout`](./configs/skills/vde-layout/SKILL.md) | Manage and modify workspace layout presets |
| [`writing-style`](./configs/skills/writing-style/SKILL.md) | Write and polish published articles, blog posts, and docs |

The complete Claude Code plugin list lives in
[`settings-base.json`](./configs/claude/settings-base.json), keeping the README
from duplicating configuration that changes frequently.

## Quick Start

Prerequisites:

- macOS on Apple silicon
- Xcode Command Line Tools
- [Homebrew](https://brew.sh/)

> `setup.sh` replaces the configuration targets listed below with symlinks.
> Review the repository before running it on an existing machine.

```bash
git clone https://github.com/nozomi-koborinai/dotfiles.git ~/dotfiles
cd ~/dotfiles
./setup.sh
```

The setup script installs missing Brewfile packages, links the managed
configuration, installs Node.js and vde-layout through mise, and restores the
Neovim plugin versions pinned in `lazy-lock.json`. A project that pins Node
with `.nvmrc`, `.node-version`, or `mise.toml` switches to it on `cd`.

Browser extension settings such as [Vimium](./configs/vimium/README.md) and
keyboard layouts such as [Conductor Monokey](./configs/conductor-monokey/README.md)
cannot be symlinked by macOS; their configuration files live in `configs/` and
are applied via their respective configurator or options interfaces.

### Optional: Start Colima

```bash
colima start --cpu 2 --memory 4 --disk 150
dotfiles sync
```

After the VM has been created, use `colima start` and `colima stop` as needed.

## Daily Workflow

| Command | What it does |
|---------|--------------|
| `dotfiles sync` | Pull changes, install missing dependencies, apply symlinks, and restore pinned Neovim plugins |
| `dotfiles update` | Upgrade Homebrew packages, CLI extensions, Zeno, mise tools (Node.js within its major, vde-layout), and Neovim plugins |
| `dotfiles prune` | List undeclared formulae, casks, taps, and Neovim plugins, then remove them after confirmation |

For Homebrew, `sync` reports packages that are installed locally but absent
from the Brewfile; it does not uninstall them. Add a package to the Brewfile to
keep it. `dotfiles prune` lists undeclared formulae, casks, and taps, and the
Neovim plugins it can preview, then removes them only after `y`, `Y`, or `yes`.
`--yes` skips the question. With no terminal and no `--yes`, prune removes
nothing. An empty list exits 0 without asking.

Node.js and global npm CLIs come from mise. They are declared in
[`configs/mise/config.toml`](./configs/mise/config.toml). Add a global CLI
there as an `npm:` tool. `npm install -g` hides that command after a project
switches Node. A `package.json` does not select Node.

When `dotfiles update` changes `configs/nvim/lazy-lock.json`, commit that file
so every machine receives the same plugin versions. When update reports a
newer Node.js major, raise `node` in `configs/mise/config.toml` and commit it.
`dotfiles update` never rewrites that file itself.

`rcd` and `rcl` read `$NZM_PROJECTS`. If that variable is unset, the first
existing directory of `~/StudioProjects` and `~/vs-code-projects` is used.
Set `NZM_PROJECTS` in `~/.zshrc.local` on a machine that uses another path.

## Workspace Layouts

Open the WezTerm Command Palette with `Cmd+P`:

| Preset | Layout |
|--------|--------|
| **nzm: Dev** | Neovim + Claude Code + two terminals |
| **nzm: Dev (Cursor)** | Cursor on the left; Claude Code + two terminals on the right |
| **nzm: Workspace** | Neovim + Claude Code + one terminal, rooted at `~/dotfiles` |
| **nzm: Workspace (Cursor)** | The Cursor layout rooted at `~/dotfiles` |

The presets are declared in
[`configs/vde/layout/config.yml`](./configs/vde/layout/config.yml).

## Keybindings

<details>
<summary><strong>WezTerm</strong> — leader: <code>Ctrl+Q</code></summary>

### Workspaces and tabs

| Key | Action |
|-----|--------|
| `Leader → W` | Switch workspace |
| `Leader → Shift+W` | Create workspace |
| `Leader → $` | Rename workspace |
| `Cmd+T` / `Cmd+W` | Create / close tab |
| `Ctrl+Tab` / `Ctrl+Shift+Tab` | Next / previous tab |
| `Cmd+1-9` | Select tab 1-9 |
| `Leader → {` / `}` | Move tab position |

### Panes

| Key | Action |
|-----|--------|
| `Leader → D` | Split pane downward |
| `Leader → R` | Split pane to the right |
| `Leader → X` | Close pane |
| `Leader → H/J/K/L` | Navigate panes |
| `Leader → Z` | Toggle pane zoom |
| `Leader → O` | Rotate panes |
| `Leader → Shift+S` | Swap panes |
| `Leader → 1-4` | Select pane by number |
| `Leader → S` | Resize mode (`H/J/K/L` to adjust, `Enter`/`Esc` to exit) |

### Selection and copy

| Key | Action |
|-----|--------|
| `Leader → Space` | QuickSelect URLs, hashes, and other detected text |
| `Leader → U` | Select a URL and open it in a browser |
| `Leader → E` | Emoji / Nerd Font picker |
| `Leader → [` | Copy mode with Vim keys |
| `Shift+↑/↓` | Jump between shell prompts |

</details>

<details>
<summary><strong>Hammerspoon</strong> — leader: <code>Ctrl+A</code></summary>

| Key | Action |
|-----|--------|
| `Ctrl+A → Z` | Maximize window |
| `Ctrl+A → H/J/K/L` | Focus the window in that direction |
| `Ctrl+A → Shift+H/J/K/L` | Move the window to the display in that direction |
| `Ctrl+A → 1/2/3` | Split the two frontmost windows at 1:1, 2:1, or 3:1 |
| `Ctrl+A → B` | Toggle Google Chrome |
| `Ctrl+A → Q` | Toggle WezTerm |
| `Ctrl+A → S` | Toggle Grok Build (fka Cursor) |
| `Ctrl+A → E` | Toggle Ableton Live |
| `Ctrl+A → G` | Toggle Grok Bot |
| `Ctrl+A → N` | Toggle Notion |
| `Ctrl+A → Esc` | Cancel |

</details>

## Repository Structure

```text
.
├── .github/workflows/   # Static validation on pull requests and main
├── AGENTS.md             # Canonical repository instructions for coding agents
├── CLAUDE.md             # Claude Code adapter that imports AGENTS.md
├── Brewfile              # Homebrew packages, casks, and taps
├── deno.json             # Validation task and pinned parser imports
├── deno.lock             # Exact validation dependency graph
├── README.md             # Human-facing setup and usage guide
├── setup.sh              # Initial setup and configuration linking
├── lib.sh                # Shared setup and maintenance helpers
├── stylua.toml           # Lua formatting configuration
├── scripts/
│   ├── validate.ts       # Static config, hygiene, and README consistency checks
│   └── validate_test.ts  # Unit tests for validation helpers
├── bin/
│   ├── dotfiles          # sync / update / prune command
│   ├── nzm-cursor-split  # Cursor + WezTerm split launcher
│   └── nzm-zeno-server   # Zeno socket server isolated from project Deno configs
└── configs/
    ├── claude/           # Claude Code base settings
    ├── colima/           # Colima VM configuration
    ├── conductor-monokey/# Conductor Monokey keyboard layout export
    ├── cursor/           # Cursor always-applied rules (pstack models)
    ├── docker/           # Docker CLI configuration
    ├── gh/               # GitHub CLI
    ├── hammerspoon/      # macOS window management
    ├── karabiner/        # Karabiner-Elements keyboard configuration
    ├── lazygit/          # Lazygit configuration
    ├── mise/             # Node.js and global npm CLIs (~/.config/mise/config.toml)
    ├── nvim/             # Neovim configuration and plugin lockfile
    ├── skills/           # Shared Claude Code and Cursor skills
    ├── vde/              # WezTerm workspace layouts
    ├── vimium/           # Vimium Chrome extension options
    ├── wezterm/          # Terminal configuration and keybindings
    ├── zeno/             # Shell abbreviations and completions
    ├── gitconfig         # ~/.gitconfig
    ├── gitignore         # ~/.config/git/ignore
    └── zshrc             # ~/.zshrc
```
