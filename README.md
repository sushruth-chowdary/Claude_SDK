# Claude_SDK

A learning project for the **Claude Agent SDK** (`claude-agent-sdk`) in Python.
It shows how to have Claude write files for you: a script sends Claude a task,
Claude uses file tools to build the result, and the script prints each step as it happens.

## What's in this repo

| Path | Purpose |
| --- | --- |
| `login_page_agent.py` | Example agent. Asks Claude to build a login page (HTML, CSS, JS) for the "Code Fashion" store. |
| `code_fashion/` | Output folder. The agent writes `login.html`, `styles.css`, and `script.js` here. |
| `requirements.txt` | Python dependencies: `claude-agent-sdk` and `anyio`. |
| `CLAUDE.md` | Project instructions for Claude Code (scope and requirements of this learning project). |

## Setup

Requires Python 3.10 or newer (the local virtualenv was built with 3.12).

```bash
python -m venv .venv
source .venv/bin/activate          # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

The SDK needs access to Claude. Set your Anthropic API key first:

```bash
export ANTHROPIC_API_KEY="your-key-here"   # PowerShell: $env:ANTHROPIC_API_KEY="your-key-here"
```

## Run the example

```bash
python login_page_agent.py
```

The script streams progress to the terminal: the session model, each tool call, and a final
summary with turns, time, and cost. When it finishes, open `code_fashion/login.html` in a browser.

## How the SDK is used

The core of `login_page_agent.py` is a `query()` call with `ClaudeAgentOptions`:

```python
options = ClaudeAgentOptions(
    system_prompt=SYSTEM_PROMPT,           # who Claude is for this task
    cwd=str(OUTPUT_DIR),                   # working directory for the agent
    allowed_tools=["Read", "Write", "Edit"],  # only file tools, no shell
    permission_mode="acceptEdits",         # auto-approve file edits
    max_turns=15,                          # stop after 15 turns
)

async for message in query(prompt=TASK_PROMPT, options=options):
    print_message(message)                 # handle each streamed message
```

Messages are typed (`SystemMessage`, `AssistantMessage`, `UserMessage`, `ResultMessage`),
so the script can react to text, tool use, tool results, and the final result.

To choose a different model, add `model="claude-haiku-5-5"` (or an alias such as `"sonnet"`)
to `ClaudeAgentOptions`.

## Notes

- `permission_mode="acceptEdits"` lets the agent write files without asking. Only use it
  in a folder you're happy for Claude to change, as the script does here.
- The login page is a mock. Its "Sign In" button uses `setTimeout` and no backend.
