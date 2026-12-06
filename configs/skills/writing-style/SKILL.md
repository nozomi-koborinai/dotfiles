---
name: writing-style
description: >-
  Write, review, and polish prose that Nozomi Koborinai publishes, mostly in
  Japanese: technical articles, blog posts, documentation, and READMEs. Use
  when drafting or editing an article for Zenn, Qiita, or koborin.ai, a docs
  page, or other published prose. Covers voice references, cutting restated
  or off-topic text, list-first supplements, cross-references, links, images,
  and Japanese notation, and loads extra rules for Zenn notation and for
  TerraDart articles.
---

# Writing style

These rules cover prose the user publishes under his own name. Slides follow [`tech-talk-slides`](../tech-talk-slides/SKILL.md) instead.

- For sentence-level standards, use the `technical-writing` skill and check the draft with the `unslop` skill if they are installed.
- From `tech-talk-slides`, apply "Keep facts and opinions apart" and the bullets on metaphor verbs and sweeping claims to articles as well.

## Load the rules for the medium and topic

| When | Read |
|---|---|
| Writing for Zenn | [`references/zenn.md`](references/zenn.md) |
| Writing about TerraDart | [`references/terradart.md`](references/terradart.md) |

## Match the author's voice

Before drafting, read one or two recent posts on [koborin.ai](https://koborin.ai/ja/blog/) and [Zenn](https://zenn.dev/nozomi_cobo). Follow their tone and structure.

## Write only what this reader needs

- Cut explanations the reader has no use for, such as how to operate the demo app.
- Scope a warning to what the reader's own steps create. Leave out general production advice.
- Don't restate in prose or bullets what a directory tree, a code comment, or command output already shows.
- Keep peripheral code and off-topic steps out of the main flow. Examples: a Dockerfile, full server or UI source, full config files, and cleanup after the demo. Keep the excerpt that matters inline and collapse the rest where the medium allows it.

## Put supplements in lists

- Write the environment, a diagram legend, a list of generated files, the key points of code or commands, and caveats as short bullets that end in nouns (体言止め), not as long です・ます paragraphs.
- Introduce each step in one or two sentences, then go straight to the command or code.

| Before | After |
|---|---|
| 検証には Flutter 3.50.0（同梱の Dart 3.14.0）、TerraDart CLI 0.38.1、Docker、`gcloud` CLI を使いました。 | `- **Flutter / Dart**: Flutter 3.50.0（同梱の Dart 3.14.0）`<br>`- **TerraDart CLI**: 0.38.1`<br>`- **その他ツール**: Docker、gcloud CLI` |

## Refer to other sections in plain text

Write 「第 7 章の手順でクリーンアップ」, 「初期化手順」, or 「『はじめに』の構成図」. Don't use the § sign or an in-page anchor link.

## Links

- Link the official docs and repositories the reader needs at the point where they need them.
- Don't link the same page twice. End with at most one link, usually to the main repository, rather than a list of docs.

## Images

Use only real screenshots and real screen or terminal recordings. Never use AI-generated or synthesized images or GIFs, including mock terminal logs. If a capture doesn't exist yet, record it or leave a placeholder and tell the user. Diagrams drawn in a tool such as draw.io are fine; for Google Cloud diagrams use [`readable-gcp-architecture-diagram`](../readable-gcp-architecture-diagram/SKILL.md).

## Japanese notation

- Put a half-width space between Japanese and alphanumerics or code: 「Flutter アプリ」「第 7 章」「5 つ」「`dev` にデプロイ」.
- Write the long vowel in katakana terms: サーバー, ユーザー, not サーバ.
- In a long title, put a comma (読点) at the main phrase break: 「TerraDart で実現する、Flutter アプリ × IaC の型安全な連携」.
- Give a shortened term once and use only the short form after: 「クラウドインフラ（以下、インフラ）」.

## Before calling it done

Render the piece in the medium's preview. Open every collapsed block, card, embed, and image, and confirm each one shows.
