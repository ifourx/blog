# Skills

Skills follow the open [Agent Skills specification](https://agentskills.io/home), making them portable across coding agent systems beyond GitHub Copilot.

> [!note] How do Agent Skills work?
> Agents load skills through **progressive disclosure**, in three stages:
>
> 1. **Discovery**: At startup, agents load only the name and description of each available skill, just enough to know when it might be relevant.
> 2. **Activation**: When a task matches a skill's description, the agent reads the full SKILL.md instructions into context.
> 3. **Execution**: The agent follows the instructions, optionally executing bundled code or loading referenced files as needed.

For **project skills (repo-level)**, specific to a single repository, create a `.github/skills/`, `.claude/skills/`, or `.agents/skills/` directory in your repository.

For **personal skills (user-level)**, shared across projects, create a `$HOME/.copilot/skills/` or `$HOME/.agents/skills/` directory in your local home directory.

Within the `skills` directory, create a subdirectory for your new skill. Each skill should have its own directory (for example, `.github/skills/webapp-testing`).

In your skill subdirectory, create a `SKILL.md` file containing your skill's instructions.

::: important
Skill files must be named `SKILL.md`.
:::

## Agent skills

- [LSP server](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/add-lsp-servers)

## 安装与卸载

Awesome GitHub Copilot repository: 

`/skills`: 管理skills, 启用或禁用

```sh
# copilot skill --help
copilot skill list
copilot skill add
copilot skill {remove, enable, disable} <name>

# copilot mcp --help

# copilot plugin --help
copilot plugin list
copilot plugin {install, uninstall, update, enable, disable} <name>
```
