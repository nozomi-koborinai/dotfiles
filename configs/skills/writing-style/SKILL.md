---
name: writing-style
description: >-
  Write, review, and polish prose that Nozomi Koborinai publishes, mostly in
  Japanese: technical articles, blog posts, documentation, and READMEs. Use
  when drafting or editing an article for Zenn, Qiita, or koborin.ai, a docs
  page, or other published prose. Covers the author's voice, cutting restated
  or off-topic text, defining terms, scoping claims, structure and order,
  list-first supplements, cross-references, links, images, and Japanese
  notation, and loads extra rules for Zenn notation and for TerraDart
  articles.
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

- Before drafting, read one or two recent posts on [koborin.ai](https://koborin.ai/ja/blog/) and [Zenn](https://zenn.dev/nozomi_cobo). Follow their tone and structure.
- Keep the conversational touches the author chose, such as opening with 「たとえば、」 or 「（ここでいうクラウドは Google Cloud, AWS, Azure など）」. Propose a change to them; don't rewrite them away.
- Open with what the piece builds or explains. Don't invent a hook question or a hypothetical scenario.

## Write only what this reader needs

- Cut explanations the reader has no use for: how to operate the demo app, why a flag avoids an error the reader never sees, a pinned dependency's checksum, settings the reader won't change.
- Scope a warning to what the reader's own steps create. Leave out general production advice.
- Describe the environment you actually verified on. Don't add platforms you didn't run, or caveats about what you didn't do when the text already shows what you did.
- Don't restate in prose or bullets what a directory tree, a code comment, or command output already shows. Don't end with a recap section that repeats the body.
- Keep peripheral code and off-topic steps out of the main flow. Examples: a Dockerfile, full server or UI source, full config files, and cleanup after the demo. Keep the excerpt that matters inline and collapse the rest where the medium allows it.
- Point to the official docs for option lists and setups the piece doesn't walk through, instead of reproducing them.

## Define terms before you lean on them

- Pin a broad word to this piece at first use, then keep that one word: 「クラウド（ここでいうクラウドは Google Cloud, AWS, Azure など）」「クラウドインフラ（以下、インフラ）」「Web API（以下、API）」. Don't drift between クラウド and インフラ.
- Gloss a term the target reader may not know with its role in parentheses: 「Cloud Run（アプリケーションサーバー）」「Cloud SQL（データベースサーバー）」.
- Replace tool-internal jargon with words the reader already uses. 「出力」「出力名」「変更漏れ」「生成リーダー」 mean nothing to someone new to the tool; say what the thing is or does. Avoid words that call up something else, such as 資格情報 for credentials (read as certification); write 認証情報.
- Name things so they have one reading. 「Dart API」 can mean a web API written in Dart or a Dart library's public interface.
- Explain a tool's core concept, class, or command before the code or steps use it. Don't mention a mechanism, such as code generation, before the piece has introduced it.
- Make an unfamiliar term with official docs a text link at first use.

## Make every claim hold

- Say in which situation a statement is true. 「インフラ側の責務は API の接続先を出力として定義すること」 leaves too much room; tie it to the setup the piece describes.
- Don't present a general property as specific to this case, such as a problem every untyped string has.
- Don't write a claim the piece's own steps contradict, such as 「クラウドにリソースを作らずに試す」 in a walkthrough that deploys.
- Build a factual passage as fact, then consequence, then what you did about it: 「そもそも Dart を公式にサポートしていません。さらに、サポートと保守も終了しました。こうした状況をきっかけに…」.
- Use the real values from the run in examples, such as the actual project ID, not placeholders the reader must reconcile.

## Structure and flow

- Open each chapter with one or two sentences before its bullets or code. Introduce an image or GIF before showing it.
- Introduce each step in one or two sentences, then go straight to the command or code.
- Keep one order everywhere: a directory tree, the bullets about it, and the walkthrough list items in the same order.
- Read the table of contents on its own. Start with 「はじめに」, put the general section before the specific one (「TerraDart とは」 before 「今回 TerraDart で定義するインフラ」), and keep headings short (「作業環境」).
- Use a callout box only for a note that must stand out, never in place of a heading.
- Show short excerpts of real output for the key commands, such as the plan's resource list and the `Apply complete!` line.

## Put supplements in lists

Write the environment, a diagram legend, a list of generated files, the key points of code or commands, and caveats as short bullets that end in nouns (体言止め), not as long です・ます paragraphs.

| Before | After |
|---|---|
| 検証には Flutter 3.50.0（同梱の Dart 3.14.0）、TerraDart CLI 0.38.1、Docker、`gcloud` CLI を使いました。 | `- **Flutter / Dart**: Flutter 3.50.0（同梱の Dart 3.14.0）`<br>`- **TerraDart CLI**: 0.38.1`<br>`- **その他ツール**: Docker、gcloud CLI` |

## Refer to other sections in plain text

Write 「第 7 章の手順でクリーンアップ」, 「初期化手順」, or 「『はじめに』の構成図」. Don't use the § sign or an in-page anchor link; a link that jumps down the page loses the reader.

## Links and embeds

- Link the official docs and repositories the reader needs at the point where they need them.
- Embed a post or slide deck where the medium supports it instead of a plain link.
- Don't link the same page twice. End with at most one link, usually to the main repository, rather than a list of docs.

## Images

- Use only real screenshots and real screen or terminal recordings. Never use AI-generated or synthesized images or GIFs, including mock terminal logs. If a capture doesn't exist yet, record it or leave a placeholder and tell the user.
- Crop a capture to the app or terminal the reader cares about. Leave out the test desktop, extra windows, and log panes.
- Record commands exactly as the piece tells the reader to run them. Don't add a flag only for the recording.
- Diagrams drawn in a tool such as draw.io are fine; for Google Cloud diagrams use [`readable-gcp-architecture-diagram`](../readable-gcp-architecture-diagram/SKILL.md). Label with words only what a logo doesn't already say.

## Japanese notation

- Put a half-width space between Japanese and alphanumerics or code: 「Flutter アプリ」「第 7 章」「5 つ」「`dev` にデプロイ」.
- Write the long vowel in katakana terms: サーバー, ユーザー, not サーバ.
- In a long title, put a comma (読点) at the main phrase break: 「TerraDart で実現する、Flutter アプリ × IaC の型安全な連携」.

## Before calling it done

Render the piece in the medium's preview. Open every collapsed block, card, embed, and image, and confirm each one shows.
