---
name: tech-talk-slides
description: >-
  Write, review, and polish slides and speaker notes for a technical talk,
  especially in Japanese or when adapting a Japanese deck to English. Use when
  drafting, auditing, or editing a tech-talk deck: spoken Japanese wording,
  Japanese line breaks, fact versus opinion, naming and clarity for first-time
  listeners, talk structure, diagrams and comparison layouts, proposal-first
  edits, and visual render checks before calling edits done.
---

# Tech-talk slides

These rules cover a deck that a speaker presents to a live audience. Apply them to slide text and to speaker notes, because the speaker reads the notes out loud.

For Google Slides mechanics such as layout reads, thumbnails, palettes, and contrast checks, use the `google-slides` skill. When adapting a Japanese deck to English, rewrite in idiomatic English engineering phrasing rather than translating literally, and check English copy with the `unslop` skill if it is installed.

## Write Japanese the way the speaker talks

Say who does what. Replace each abstract verb with the literal action.

- Don't use these verbs as metaphors: 「届く」「効く」「効いてくる」「落とす」「収束する」「引き継がれる」「担う」.
- Don't build a line on a negation contrast such as 「〜だけでなく〜も」「〜を見るだけで」「〜は入らない」. State the positive point.
- Avoid sweeping claims and formulaic assertions such as 「確実に」「誰が書いても」「〜からこそ」「〜ほど」「〜を見ればわかる」. State the realistic effect, such as 「気づきやすい」 or 「使い方を判断しやすい」.
- Don't put a textbook definition of a general term on a slide, such as 「情報隠蔽」「疎結合」「認知負荷」. Show what the idea looks like in this project.
- Prefer the spoken word to the written one. 「消費しやすい」 becomes 「使ってしまう」.
- Keep one tense within a list or sequence. Use 「〜した」 for what happened and 「〜する」 for how a flow works. Don't mix 「拾う」「PR にする」「マージした」. Write 「拾う」「PR にする」「マージする」.

| Before | After |
|---|---|
| 人の目に届く前にノイズを落とす | 人が承認する前に、書き間違いを機械的なチェックで止める |
| AI が自力で正しい形に収束しやすい | AI が自分で正しいコードに直しやすい |
| 型定義を見るだけで使い方がわかる | 型定義を見れば使い方を判断しやすい |
| わかりにくい名前は AI のコードにも引き継がれる | わかりにくい名前は AI が書くコードにもそのまま残る |

After an edit, dump the text of every slide and its speaker notes into one file and scan it. Review each hit by hand, because 「だけ」, 「落と」, and 「ほど」 also match literal uses.

```bash
rg -n '届|効[いく]|落と|収束|引き継が|担う|だけ|入らない|確実に|誰が書いても|からこそ|ほど|見れば.*わかる' slides.txt
```

Never write a quote, feeling, or monologue in the speaker's voice that the speaker did not give you. Leave the speaker's own words as written. Do not use a provocative third-party line as an unattributed slide heading where it reads as the speaker's own boast. When citing a talk, keep the speaker name, talk title, and event or venue clearly separated so an event name in parentheses after a person's name does not read like a job title.

## Keep facts and opinions apart

- Put facts such as statistics, specs, licenses, and dates in a different block from the speaker's view. Phrase the view as the speaker's own, with 「〜と思う」 or 「〜を重視している」. Never state a personal hypothesis as a general trend.
- Don't write things the speaker hasn't done as if they've done them. 「人が選んでマージした」 is a fact. 「マージまでエージェントに任せる形もあると思う」 is a proposal. Don't fix the ending of a proposal heading. Write it so readers can tell it is the speaker's opinion, not a bare assertion such as 「〜移す」. 「〜と思う」 works, and so do other endings. Apart from the ending, keep the grammatical form that the section's other headings share.
- When a slide quotes a principle or framework and another slide shows how the speaker applies it, quote the part that states the concept. Name concrete tools only on the speaker's slide, so the two slides don't say the same thing.
- Put the scope of a statistic next to the number: the source, the year, and what it counts. Example: 「※ プライベート・実験用リポジトリを含む全体数」.
- Check each technical, version, and license claim against its primary source, such as the official docs, the license text, the release notes, or the repository. Check event names and author attributions the same way. Put the source on the slide or in the notes. On a slide, give a short source name and put the full title in the notes.
- Do not present a capability inherited from an underlying tool or platform as a unique advantage of the speaker's own project. State clearly what the speaker's project adds and what comes from the base tool.

Before: 「ツールが増えて、インターフェース設計が重要になっている」. After: a fact card with the number and its source, then 「だから私はインターフェース設計を重視している」.

## Write for first-time listeners

- Open directly. Put the speaker's name and handle on the cover, and give a spoken introduction of one or two sentences. Add a self-introduction slide only when the talk needs that background.
- Make the topic clear from the cover alone. If the cover has a diagram, label its key parts.
- Move details such as internal PR and issue numbers, merge dates, CI results, and pre-release version histories to the speaker notes or cut them. Say what the design does and why it matters to the listener.
- Give each concept one name and use it on every slide and in the notes.
- Name a group by its contents, not by its position or number on a diagram. Examples: 「上の 2 層」 or 「1 + 2」 mean nothing on a slide where that diagram is not visible, and 「上の層」 misleads when the diagram draws that layer at the bottom.
- When a concept has parts, say why it is split that way and show each part's input and output in a diagram.
- Translate niche domain or legal jargon, such as tool-specific output phrases or license categories, into plain words the audience already knows. Spell out technical acronyms on first use, such as 「JIT（Just-In-Time）」 and 「AOT（Ahead-Of-Time）」.
- Format method names with trailing parentheses, such as `add()` and `addOutput()`, so listeners can distinguish methods from nouns or fields.
- Write each heading as the slide's conclusion, in one grammatical form across a section. State what the speaker does, not what they stopped doing.
- Call each third-party tool by its official name on first mention, and describe it neutrally. For a renamed product, add the old name once, such as 「X（旧 Twitter）」, then use only the new name. Do not reduce another project to a "wrapper" or a "clone", and avoid dismissive labels such as 「レガシー」 on slides for older methods that still work. Keep official deprecation or legacy notes in speaker notes.

## Show listeners where each slide fits

- When a talk has a big-picture diagram, follow it with the mechanism, then with an example.
- Put a short section label, such as 「背景」「事例」「まとめ」, in the same place on every content slide, so listeners can see when the talk moves to a new part.
- Give example slides a small tag showing which part of the big-picture diagram they correspond to.

## Visual craft

- Highlight every code and CLI block with one palette. Give each role one fixed color: keywords, types in bold, methods and arguments, strings, comments, pass and fail output, the `$` prompt, and flags. Take the colors from the product's brand or website syntax theme when one exists. Mark the line the slide is about with a background band.
- If the slide tool can color only a whole text box, render the code as a high-resolution image in that palette. Don't ship a monochrome block.
- Keep footer page numbers at WCAG AA contrast, 4.5:1, against a dark background.
- Break wrapped Japanese lines by hand at phrase or punctuation boundaries, never mid-word or mid-particle such as 「並 / べる」 or 「AI・CI 向 / けの」, and never leave one or two characters alone on the last line. Balance line lengths across lines, and match line counts across peer cards. Reword or widen the box rather than shrinking one box's font below its peers.
- Add spacing after each bullet item when the slide has enough whitespace. Skip it when the layout is tight.
- Give peer and comparison cards the same height, padding, font size, and structure. Match the kind of detail on each side, such as avoiding a date on the left paired with a CLI command on the right. Use the same sentence order when comparing before and after, show the corresponding command on both sides when one side has one, and keep arrows and grouping symmetrical.
- Show end-to-end flows and core architectural relationships as diagrams rather than rows of text cards. Show external recognition, such as a blog mention, as a cropped screenshot with the relevant line highlighted rather than a plain text quote.
- Match diagram geometry to the mental model. Place a public boundary outside and internal implementation inside, never the reverse. Keep illustrations and text visually balanced.
- Show contrast by reusing the same diagram with a different part highlighted, rather than drawing a new diagram for each point.
- Cut decorative footnotes, dates, or bottom highlight bars that do not support the slide's point or only restate the cards above. Cut parentheses and asides unless the listener needs them to understand the slide.
- Don't add a word to a kicker, heading, or label unless it changes what the line says.
- Crop screenshots to the content. Capture in dark mode for dark slides, and cut logged-out banners, sign-in prompts, cookie bars, browser chrome, and UI text that shows a product's former name.
- Write third-party product and provider names as plain text by default, especially in lists. Use a third-party logo only when it adds clear value and you have verified that its brand guidelines allow the use with unchanged colors and proportions.

## Closing QR code

- Put the QR code on a white square with a quiet zone of at least four modules on each side, even on a dark slide.
- Decode it from the rendered slide thumbnail, not from the source PNG. A decoder such as `zbarimg` must print the intended URL.

## How to run edits

- Edit the existing deck in place. Do not duplicate the presentation file.
- Stay within the approved scope. If you spot other issues, report them separately with proposals instead of changing those slides unasked.
- Before rewriting unclear slides, unifying deck-wide terms, or deleting captions, align on what the audience should and should not take away and get approval. When comparing layout alternatives, render a preview image without overwriting the live slide until the speaker picks one.
- When handling multiple requests across turns, track status clearly in three buckets: done, in progress, and awaiting decision. State the exact decision needed from the speaker in one short list.
- Change wording with find-and-replace, limited to the approved slides, so the existing fonts and colors stay. In Google Slides, call `replace_text` with `pageObjectIds` instead of `set_shape_text`, which replaces a shape's whole text.

## Render and look before you call it done

1. Render every modified slide at 1600x900 or larger. In Google Slides, call `get_slide_thumbnail` with the LARGE size.
2. Open each image. Check for overlap, clipped or overflowing text, low contrast, mid-word or short last lines, misaligned peers, and the page-number sequence.
3. Re-read the speaker notes of every modified slide against the wording rules.

Report which slides you rendered and what you fixed.
