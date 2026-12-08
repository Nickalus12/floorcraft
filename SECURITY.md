# Security policy

## Reporting a vulnerability

Use GitHub's private vulnerability reporting: open the repository's Security tab and choose Report a vulnerability, or go to https://github.com/Nickalus12/floorcraft/security/advisories/new. Do not open a public issue or discussion for a security problem.

Include what you ran, what you expected and what happened. A small reproduction file is best. You will get an acknowledgement within about a week. There is one maintainer, so a fix may take longer, and you will be told where it stands.

## What is in scope

Floorcraft runs on a developer's machine, next to code and an agent. Three parts matter.

| Part | What it does | Examples of a real problem |
| --- | --- | --- |
| The detector | Reads source files and a `DESIGN.md` from paths you give it | A crafted file that makes it run code, read outside the scanned tree, or hang without bound. A path in `DESIGN.md` that escapes the project |
| The hook | Runs after an agent edits a file and reads the edit payload | A file name or payload that causes command execution. A hook install that writes outside the project or user settings it is meant to change |
| The render audit | Drives a headless browser against a page or file you name | A page that makes the audit read local files it should not, or send data off the machine. Unsafe handling of a URL or route list |

Also in scope: the installer (`floorcraft install`), which copies files into agent host folders, and the optional 21st client, which reads an API key from the environment and calls a remote service.

## What is out of scope

| Report | Why |
| --- | --- |
| The detector misses a tell or flags fine code | Use the issue forms. It is a quality report |
| The skill text can be ignored or argued with by a model | It is guidance, not a security boundary |
| Findings in the sample `dashboard/` that need an attacker who already controls your machine | The dashboard is a demo |
| Vulnerabilities in Node, Playwright or a browser | Report those upstream |

## Handling your key

The 21st client reads `API_21ST` from the environment. Floorcraft never asks you to paste it into a chat or a file. If you find any path where a key is logged or written to disk, report it.

## Supported versions

The latest release receives fixes. Older versions do not.

## Disclosure

The maintainer will confirm the problem, prepare a fix, and publish an advisory with credit to the reporter unless you ask to stay anonymous. Please keep the details private until the fix is released.
