---
name: tech-talk-slides
description: >-
  Write and polish slides and speaker notes for a technical talk, especially
  in Japanese. Use when drafting, reviewing, or editing a tech-talk deck:
  wording, fact versus opinion, naming for first-time listeners, code and CLI
  highlighting, closing QR codes, and the render check before calling slide
  edits done.
---

# Tech-talk slides

These rules cover a deck that a speaker presents to a live audience. Apply them to slide text and to speaker notes, because the speaker reads the notes out loud.

For Google Slides mechanics such as layout reads, thumbnails, palettes, and contrast checks, use the `google-slides` skill. For English AI tells, use the `unslop` skill if it is installed.

## Write Japanese the way the speaker talks

Say who does what. Replace each abstract verb with the literal action.

- Don't use these verbs as metaphors: 「届く」「効く」「効いてくる」「落とす」「収束する」「引き継がれる」「担う」.
- Don't build a line on a negation contrast such as 「〜だけでなく〜も」「〜を見るだけで」「〜は入らない」. State the positive point.
- Don't put a textbook definition of a general term on a slide, such as 「情報隠蔽」「疎結合」「認知負荷」. Show what the idea looks like in this project.
- Prefer the spoken word to the written one. 「消費しやすい」 becomes 「使ってしまう」.

| Before | After |
|---|---|
| 人の目に届く前にノイズを落とす | 人が承認する前に、書き間違いを機械的なチェックで止める |
| AI が自力で正しい形に収束しやすい | AI が自分で正しいコードに直しやすい |
| 型定義を見るだけで使い方がわかる | 型定義を見れば使い方がわかる |
| わかりにくい名前は AI のコードにも引き継がれる | わかりにくい名前は AI が書くコードにもそのまま残る |

After an edit, dump the text of every slide and its speaker notes into one file and scan it. Review each hit by hand, because 「だけ」 and 「落と」 also match literal uses.

```bash
rg -n '届|効[いく]|落と|収束|引き継が|担う|だけ|入らない' slides.txt
```

Never write a quote, feeling, or monologue in the speaker's voice that the speaker did not give you. Leave the speaker's own words as written. Drop a provocative third-party line that could read as the speaker's own boast, such as a talk title that ends in "(Except Mine)". Name the source speaker and venue instead.

## Keep facts and opinions apart

- Put facts such as statistics, specs, licenses, and dates in a different block from the speaker's view. Phrase the view as the speaker's own, with 「〜と思う」 or 「〜を重視している」. Never state a personal hypothesis as a general trend.
- Put the scope of a statistic next to the number: the source, the year, and what it counts. Example: 「※ プライベート・実験用リポジトリを含む全体数」.
- Check each technical, version, and license claim against its primary source, such as the official docs, the license text, the release notes, or the repository. Put the source on the slide or in the notes.

Before: 「ツールが増えて、インターフェース設計が重要になっている」. After: a fact card with the number and its source, then 「だから私はインターフェース設計を重視している」.

## Write for first-time listeners

- Open directly. Put the speaker's name and handle on the cover, and give a spoken introduction of one or two sentences. Add a self-introduction slide only when the talk needs that background.
- Leave internal PR and issue numbers, merge dates, and pre-release version histories off slides. Say what the design does and why it matters to the listener.
- Give each concept one name and use it on every slide and in the notes. Name a group by its contents, not by its position on a diagram. Example: 「上の 2 層」 means nothing to a listener who missed that diagram.
- Write each heading as the slide's conclusion, in one grammatical form across a section. State what the speaker does, not what they stopped doing.
- Call each third-party tool by its official name on first mention, and describe it neutrally. Don't reduce another project to a "wrapper" or a "clone".

## Visual craft

- Highlight every code and CLI block with one palette. Give each role one fixed color: keywords, types in bold, methods and arguments, strings, comments, pass and fail output, the `$` prompt, and flags. Take the colors from the product's brand or website syntax theme when one exists. Mark the line the slide is about with a background band.
- If the slide tool can color only a whole text box, render the code as a high-resolution image in that palette. Don't ship a monochrome block.
- Keep footer page numbers at WCAG AA contrast, 4.5:1, against a dark background.
- Don't leave one character alone on the last line of wrapped Japanese text, such as 「る」 from 「確認する」. Reword, break the line by hand, or widen the box. Don't shrink one box's font below its peers.
- Give peer cards the same height, padding, and font size.
- Crop screenshots to the content. Capture in dark mode for dark slides, and cut logged-out banners, sign-in prompts, cookie bars, and browser chrome.
- Follow each third-party logo's brand guidelines. Use the official asset with unchanged colors and proportions. When the guidelines don't allow the use, write the name as text.

## Closing QR code

- Put the QR code on a white square with a quiet zone of at least four modules on each side, even on a dark slide.
- Decode it from the rendered slide thumbnail, not from the source PNG. A decoder such as `zbarimg` must print the intended URL.

## Render and look before you call it done

1. Render every modified slide at 1600x900 or larger. In Google Slides, call `get_slide_thumbnail` with the LARGE size.
2. Open each image. Check for overlap, clipped or overflowing text, low contrast, one-character last lines, misaligned peers, and the page-number sequence.
3. Re-read the speaker notes of every modified slide against the wording rules.

Report which slides you rendered and what you fixed.
