# Copilot CLI

`/plugin`: browser-use, computer-use

作用域:
repo-level: `.github/`(Copilot生态约定), `.agents/`(中立约定), `.claude/`(Claude Code 约定)
user-level: `~/.copilot/`(Copilot), `~/.agents`(中立), `~/.claude`(Claude)

优先级: repo-level > user-level

常用指令:
`/env`: 查看当前环境细节(Instructions, MCP, Skills, Agents, Plugins, Hook...)
`/instructions`: 切换Instructions文件

```sh terminal
# install with script
curl -fsSL https://gh.io/copilot-install | bash

copilot update

copilot --allow-all --enable-all-github-mcp-tools

copilot [ --resume, --continue]
```

The `--enable-all-github-mcp-tools` flag enables all GitHub MCP (Model Context Protocol) tools, giving Copilot CLI access to GitHub features like creating issues, managing repositories, and more.

Depending on your Copilot CLI configuration (for example, if you don't use the `--allow-all` option), you may be prompted to enable certain features during the session. Respond yes to these prompts as well.

To reset previously approved tools, use:`/reset-allowed-tools`

## Add LLM models

Run `copilot help providers` for full setup instructions.

See more: [Add LLM models](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-llm-models)

`vim ~/.copilot/providers.json`

```json
{
  "providers": [
    {
      "name": "my-provider",
      "type": "openai",
      "baseUrl": "https://openrouter.ai/api/v1",
      "apiKey": "${API_KEY}"
    }
  ],
  "models": [
    {
      "id": "deepseek/deepseek-v4.1-flash-1017",
      "provider": "my-provider"
    },
    {
      "id": "deepseek/deepseek-v4-pro-0813",
      "provider": "my-provider"
    }
  ]
}
```

## Plan mode

1. Press `Shift + Tab` to toggle between normal mode and plan mode.
   Alternatively, you can use the `/plan` command in normal mode to achieve the same effect.

2. Once the plan is complete, select **Exit to Interactive execution mode without running the plan** (`ctrl`+`y`: 预览plan mode下生成的plan.md,可以编辑此文件添加更多细节) and then enter a prompt such as `/fleet implement the plan`.

```copilot
/fleet Implement the plan. Use the @CUSTOM-AGENT-NAME agent to create tests for each component.
```

### Monitoring progress

Use the `/tasks` slash command to see a list of background tasks relating to the current session. This will include any subtasks handled by subagents when you use the `/fleet` command.

## Hand-off task

- **Autopilot mode** runs locally in your CLI session.
- `/delegate` or `&` pushes the task to **Copilot cloud agent** on GitHub.

  ```copilot
  /delegate --base main complete the API integration tests and fix any failing edge cases
  ```

## Tips

### Enable remote control for a Copilot CLI session

Use the `/keep-alive` slash command to prevent your machine from going to sleep while you're away.

Enable remote control `/remote on`

## Customize Copilot CLI

### Custom Instructions

see [instructions.md](instructions.md)

### Hooks

see: [use hooks](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/use-hooks)

For more information, see GitHub Copilot [hooks reference](https://docs.github.com/en/copilot/reference/hooks-reference)

- [Tool Guardian](https://github.com/github/awesome-copilot/tree/main/hooks)
- [Session Logger](https://github.com/github/awesome-copilot/tree/main/hooks)
- [Secrets Scanner](https://github.com/github/awesome-copilot/tree/main/hooks)

### Skills

see [SKILLS.md](skills.md)

### Plugins

The community library for GitHub Copilot:

- [awesome-copilot](https://awesome-copilot.github.com) (GitHub: github/awesome-copilot)

Installed path: `~/.copilot/installed-plugins/`

Github Copilot [CLI plugin reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-plugin-reference)

```copilot
/plugin marketplace list

/plugin list
/plugin install PLUGIN-NAME@MARKETPLACE-NAME
/plugin uninstall PLUGIN-NAME
```

**Multi-Agent Workflow**: [Gem Team](https://github.com/github/awesome-copilot/tree/main/plugins/gem-team)

## Copilot CLI reference

### Command

Find commands and keyboard shortcuts to help you use Copilot CLI effectively: [GitHub Copilot CLI command reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference)

`/experimental`: Toggle, set, or show experimental features.

`/undo`, `/rewind`: Rewind to a previous point(`double Esc` keypress), If there's text in the input area, pressing Esc twice in quick succession clears the text.

::: tip
Rewind is unavailable in the following situations:

- Files over 10 MB.
- More than 500 changed files.

:::

`/statusline`: Configure status line items.

`/theme`: View or set color mode.

#### Session

`/share`: Share the session to a Markdown file, interactive HTML file, or GitHub gist.

`/clear`, `/new`, `/reset`: Start a new conversation.

`/session files`: List files modified in this session.

`/rename`: Rename the current session (alias for `/session rename`).

`/resume`, `/continue`: Switch to a different session by choosing from a list (optionally specify a session ID).

#### Chronicle

generate standup reports, get personalized tips, and receive suggestions for improving your `.github/copilot-instructions.md` file.

- At the start of your day: Run `/chronicle standup last 3 days` to generate a reminder of what you worked on recently and the CLI session you were working in.

- Periodically, to level up: Run `/chronicle tips` every week or two to discover features and workflow improvements you might be missing.

- When Copilot keeps making the same mistake: Run `/chronicle improve` to identify the pattern and generate custom instructions to fix it.

- `/chronicle reindex`: Rebuilds the session store from your session history files.

#### Research

使用 `/research` 深入研究并生成markdown格式的报告

```copilot
/research What is the architecture of this codebase?
/research How does React implement concurrent rendering?
/research How do I add an endpoint to the API?
/research What's the difference between JWT and session-based authentication?
/research How is the session management system implemented in this repo?
```

使用 `/share research`导出生成的markdown报告

#### Review code

`/review`, `/pr`
see more: [Managing pull requests](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/manage-pull-requests)

### Config

[GitHub Copilot CLI configuration directory](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-config-dir-reference)

## Hands-on practice

[Take flight with GitHub Copilot](https://learn.github.com/skills#take-flight-with-github-copilot)
