<img src="assets/logo.svg" width="48" align="right" alt="TRACE logo"/>

# Install

Pick your agent below. TRACE is one skill ([`skills/trace/SKILL.md`](skills/trace/SKILL.md)). Everything else in this repo loads that skill into different agents, plus optional task hooks and an optional local helper.

The plugins' automatic check is a small Node.js script, so `node` (22.23+ or 24) needs to be on the PATH of non-interactive shells. Nix and nvm users: check this first.

## Claude Code

```
/plugin marketplace add kg290/trace
```
```
/plugin install trace@trace
```

Send these as two separate prompts. On Claude Code 2.1.275+ one prompt is enough: `/plugin install trace --marketplace kg290/trace`. From a terminal, run `claude plugin marketplace add kg290/trace`, then `claude plugin install trace@trace`.

The same commands work in the Claude Code desktop app: type them in the prompt box, or use **+** → **Plugins** → **Add plugin**.

Start a new session and type `/trace`. The plugin skill appears as **`/trace:trace`**.

## Codex

```bash
codex plugin marketplace add kg290/trace
codex plugin add trace@trace
```

Run `codex`, open `/hooks`, review and trust both TRACE hooks. `UserPromptSubmit` prepares the criteria before coding and `Stop` requests a check at handoff. Enable the hooks you intend to use, then start a new thread. You can also install from the plugin browser: open `/plugins` and choose **TRACE**. The Codex desktop app picks the plugin up after a restart.

Invoke it as **`$trace:trace`**, or pick TRACE under **`@`**.

## Any other agent, or one project only

Clone the repo and install the skill straight into a project:

```bash
git clone https://github.com/kg290/trace.git && cd trace
node install.mjs --project /path/to/project                 # Claude Code and Codex skill folders
node install.mjs --project /path/to/project --agent claude  # one host only (or codex)
node install.mjs --project /path/to/project --agent claude --auto-check
```

This copies `skills/trace` into the project's `.claude/skills/` and `.agents/skills/` by default. Adding `--auto-check` for Claude Code also registers `UserPromptSubmit` and `Stop` in the project's `.claude/settings.json`. This install leaves global settings alone. Other agents that read those folders can use it too. If yours doesn't, point it at [`skills/trace/SKILL.md`](skills/trace/SKILL.md) and ask it to install that file as a skill.

The installer never overwrites. It refuses to install over an existing skill and refuses to remove files you changed. Use either the plugin or this installer, not both, or TRACE shows up twice.

## The optional local helper

The skill works with your agent's own tools. The helper adds exact, repeatable checks: local browser flows with screenshots, HTTP, Node CLI and library checks, and frozen verification.

```bash
npm ci --ignore-scripts
npx playwright install chromium     # only for browser checks
npm run build
```

| You installed | How the skill finds the helper |
| --- | --- |
| The per-project installer | Reinstall after building. `runtime.json` then points at `dist/cli.js` |
| A plugin | Put `trace-local` on your PATH: `npm pack`, then `npm install -g ./trace-local-experiment-0.3.0.tgz --omit=dev --ignore-scripts` |

Check it with `trace-local --version`. Commands, statuses and permission flags are in [docs/CLI.md](docs/CLI.md).

## Freeze acceptance criteria before coding

With TRACE hooks enabled, a new prompt tells the existing agent to freeze criteria for an implementation or fix. Each criterion quotes the request and records an expected outcome and how to check it. The agent shows the criteria and keeps the task ID and SHA-256 digest in the conversation before editing. At completion it reads the original criteria and reports evidence for each row. Manual skill users can invoke TRACE at the start of a coding task.

Receipts are private files under the TRACE evidence store, outside the project. The receipt tool refuses a second freeze for the same task. The prompt hook issues the ID and records the Git revision, changed-file count and a fingerprint of local changes. Freeze records the time and compares the two observations. Existing edits may already be present at the prompt. Matching observations cannot detect edits that were reverted. Untracked-file comparisons use names, sizes and modification times. Outside Git, timing is unverified.

Reads work from subfolders of the same Git checkout. They list later project freezes and earlier freezes in the same session; manual receipts carry a warning and list project history. A separately sealed copy preserves the original if its display file is removed. Keep the original ID and digest in the conversation: a local store cannot defend against someone who controls and rewrites all its files. A revised request gets a separate receipt. The hook guides the agent; it does not intercept edits or establish that the test ran. A verified fix still requires an observed failing baseline.

## Automatic checks

| | Default | Turn off |
| --- | --- | --- |
| Claude Code plugin | On | `/config` → TRACE → *Automatic checks* |
| Codex plugin | Off until you trust the hook | Untrust it in `/hooks` |
| Per-project installer | Off | Leave out `--auto-check`, or uninstall |
| Any install | | `TRACE_AUTO_CHECK=0`, or `{"autoCheck": false}` in the project's `.trace.json` |

The check works in git projects. It runs once at the end of a task that changed code, never twice in a row, and stays silent otherwise.

## Update and remove

| | Update | Remove |
| --- | --- | --- |
| Claude Code | `/plugin marketplace update trace` | `/plugin uninstall trace@trace` |
| Codex | `codex plugin marketplace upgrade trace` | Uninstall in `/plugins`, then `codex plugin marketplace remove trace` |
| Per-project | `node install.mjs --project <path> --uninstall`, then install again | `node install.mjs --project <path> --uninstall` |

## Troubleshooting

**The automatic check never runs.** Check that `node --version` works in a non-interactive shell, that the project is a git repository, and (in Codex) that the hook for the missing behavior is trusted in `/hooks`. Also make sure neither `TRACE_AUTO_CHECK=0` nor `{"autoCheck": false}` is set.

**TRACE appears twice.** You have both the plugin and a per-project install. Run `node install.mjs --project <path> --uninstall`.

**The skill says the helper is missing.** That's fine: it uses your agent's tools instead. To add the helper, see [The optional local helper](#the-optional-local-helper).

**It doesn't run on its own.** Name it: *use TRACE to check the feature you just built*.
