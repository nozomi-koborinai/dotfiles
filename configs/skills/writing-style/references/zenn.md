# Zenn articles

Notation is defined in Zenn's [Markdown guide](https://zenn.dev/zenn/articles/markdown-guide) and [CLI guide](https://zenn.dev/zenn/articles/zenn-cli-guide). Check them when a notation below doesn't render.

## Front matter and publishing

```yaml
---
title: "TerraDart で実現する、Flutter アプリ × IaC の型安全な連携"
emoji: "💙"
type: "tech"
topics: ["flutter", "dart", "terradart", "iac", "googlecloud"]
published: true
published_at: "2026-12-06 00:00"
---
```

- The file name is the slug: 12 to 50 characters of `a-z0-9`, `-`, and `_`. Renaming the file after publishing creates a separate article.
- `topics` takes up to five tags.
- To schedule publishing, set `published: true` and a future `published_at` in JST, as `YYYY-MM-DD` or `YYYY-MM-DD hh:mm`. Zenn accepts `published_at` only once, so confirm the date and time with the user before the push.
- Keep a draft at `published: false` without `published_at`.

## Line breaks

Zenn renders a single newline as a line break and a blank line as a new paragraph. Keep one topic in one paragraph, and put a blank line where the topic changes. Don't break after every 「。」.

## Notation

- Collapse peripheral code and off-topic steps with `:::details <title>`. Make the title say what is inside, such as 「server/Dockerfile 全文（コピー用）」. When the block contains another block such as `:::message`, add a colon to the outer fence: `::::details` … `::::`.
- Use `:::message` for a note and `:::message alert` for cost and security warnings. Keep them to the few the reader must not miss.
- Link related official docs and repositories with a link card on its own line, such as `@[card](https://terradart.dev/docs/)`.
- Embed a Speaker Deck talk with `@[speakerdeck]` followed by the talk's `data-id` in parentheses. Take the `data-id` from Speaker Deck's embed code.
- Embed an X post by putting its URL alone on a line, with a blank line before and after.
- Show where a command runs with the code block's file name label, ```` ```bash:infra/ ````, instead of a `cd` command.
- Put images under `images/<slug>/` in the repository and reference them as `/images/<slug>/<file>`.

## Preview

Run `npx zenn preview` and check the rendered article as the main skill's final step describes.
