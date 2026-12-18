"""
Code Fashion - Login Page Generator
-----------------------------------
Uses the Claude Agent SDK to have Claude build a standard login page
(HTML + CSS + JS) for the "Code Fashion" e-commerce website.

Run:
    pip install -r requirements.txt
    python login_page_agent.py
"""

from pathlib import Path

import anyio
from claude_agent_sdk import (
    AssistantMessage,
    ClaudeAgentOptions,
    ResultMessage,
    SystemMessage,
    TextBlock,
    ToolResultBlock,
    ToolUseBlock,
    UserMessage,
    query,
)

OUTPUT_DIR = Path(__file__).parent / "code_fashion"

SYSTEM_PROMPT = """You are a senior front-end engineer building pages for
"Code Fashion", a modern online clothing store. Write clean, accessible,
responsive, dependency-free HTML/CSS/JavaScript."""

TASK_PROMPT = """Create a standard login page for the "Code Fashion" e-commerce website
in the current directory. Write exactly these three files:

1. login.html  - semantic markup, links styles.css and script.js
2. styles.css  - styling
3. script.js   - client-side behaviour

Requirements:
- Brand header with the "Code Fashion" logo text and a short tagline.
- Login form: email, password (with show/hide toggle), "Remember me"
  checkbox, "Forgot password?" link, and a primary "Sign In" button.
- Client-side validation (valid email format, password >= 8 chars) with
  inline, accessible error messages (aria-live / aria-describedby).
- Divider + "Continue with Google" / "Continue with Apple" buttons.
- "New to Code Fashion? Create an account" link at the bottom.
- Fashion-store look: split layout with a decorative brand panel on the
  left (CSS gradient, no external images) and the form on the right;
  collapses to a single column on mobile.
- Labels for every input, visible focus states, good colour contrast.
- On a valid submit, show a "Signing in..." state, then a success message
  (no real backend - mock it with setTimeout).

When finished, reply with a short summary of the files you created."""


# --------------------------------------------------------------------------
# Message formatting helpers
# --------------------------------------------------------------------------
def print_message(message) -> None:
    """Pretty-print each message type the SDK streams back."""
    if isinstance(message, SystemMessage):
        if message.subtype == "init":
            print(f"[system] session started (model: {message.data.get('model')})")

    elif isinstance(message, AssistantMessage):
        for block in message.content:
            if isinstance(block, TextBlock):
                print(f"\n[claude] {block.text}")
            elif isinstance(block, ToolUseBlock):
                target = block.input.get("file_path") or block.input.get("command") or ""
                print(f"[tool ->] {block.name} {target}")

    elif isinstance(message, UserMessage):
        if isinstance(message.content, list):
            for block in message.content:
                if isinstance(block, ToolResultBlock):
                    status = "error" if block.is_error else "ok"
                    print(f"[tool <-] {status}")

    elif isinstance(message, ResultMessage):
        print("\n" + "=" * 60)
        print(f"Done: {message.subtype}  |  turns: {message.num_turns}  |  "
              f"time: {message.duration_ms / 1000:.1f}s")
        if message.total_cost_usd is not None:
            print(f"Cost: ${message.total_cost_usd:.4f}")
        print("=" * 60)


async def main() -> None:
    OUTPUT_DIR.mkdir(exist_ok=True)

    options = ClaudeAgentOptions(
        system_prompt=SYSTEM_PROMPT,
        cwd=str(OUTPUT_DIR),                     # agent works inside code_fashion/
        allowed_tools=["Read", "Write", "Edit"],  # only file tools, no Bash
        permission_mode="acceptEdits",           # auto-approve file writes
        max_turns=15,
    )

    print(f"Building Code Fashion login page in: {OUTPUT_DIR}\n")
    async for message in query(prompt=TASK_PROMPT, options=options):
        print_message(message)

    print(f"\nOpen {OUTPUT_DIR / 'login.html'} in your browser to view it.")


if __name__ == "__main__":
    anyio.run(main)
