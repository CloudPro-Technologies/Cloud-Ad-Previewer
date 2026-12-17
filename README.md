# Cloud Ad Previewer

Paste ad copy, see roughly how it will look as a **Google Search ad** or a **Facebook (Meta) feed ad**, and check it against each platform's character limits and common policy rules before you upload it.

It is a single `index.html` file. There is no build step, no server and no tracking. Images you add never leave your computer.

## Quick start

1. Download or clone this repo.
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox or Safari).
3. Enter your business name, website and (for Google) display paths at the top.
4. Choose the **Google** or **Facebook** tab and paste your copy into box 1. The preview and checks update as you type.

```bash
git clone <repo-url>
cd Cloud-Ad-Previewer
start index.html      # Windows  (macOS: open index.html, Linux: xdg-open index.html)
```

## Google tab: responsive search ads

### What you get
- A mobile and desktop preview showing up to 3 headlines and 2 descriptions, like Google does.
- Drop-downs to choose which variant fills each slot, plus **Shuffle combination**.
- A display URL built from your website and paths, e.g. `www.example.com.au › partner-visa`.
- A check table covering length, count and policy issues for every line.

### Input formats it understands
Labels are case-insensitive. A character count after the text, such as `(17)`, `[17]`, `17/30`, `- 17 chars` or a count column, is removed automatically.

| Format | Example |
| --- | --- |
| Labelled lines | `H1: Partner Visa Help (17)` · `D1 - You want a life together.` |
| Long labels | `Headline 1:` · `Headline #2 =` · `Description 1)` · `HL1:` · `Desc 1:` |
| Bullets and bold | `- H1: …` · `• H2: …` · `**H1:** …` |
| Label with count | `H1 (17): Partner Visa Help` |
| No separator | `H1 Partner Visa Help` |
| Sheet (tab-separated) | `H1⇥Partner Visa Help⇥17` |
| Markdown table | `\| H1 \| Partner Visa Help \| 17 \|` (header row is ignored) |
| CSV | `H1,"Partner Visa Help",17` |
| Ads Editor / wide export | Header row `Headline 1⇥Headline 2⇥Description 1` with text in the rows below (other columns are ignored) |
| Section lists | A `Headlines` heading followed by a list, then `Descriptions` with another list |
| Unlabelled lines | Sorted by length: 40 characters or fewer counts as a headline (a warning is shown) |

Lines with the same label (e.g. two `H1:` lines) become alternatives for that slot. Text that wraps onto the next line stays with its label. A label in the middle of a sentence, such as `We help with D1: forms`, is treated as text, not as a new label.

### Checks
| Rule | Limit |
| --- | --- |
| Headline length | 30 characters |
| Description length | 90 characters |
| Path 1 / Path 2 | 15 characters each, no spaces |
| Number of headlines | 3 to 15 |
| Number of descriptions | 2 to 4 |
| Double-width characters (Chinese, Japanese, Korean) | Count as 2, as Google counts them |

Policy flags: `!` in a headline, more than one `!` in a description, repeated punctuation (`!!`, `?!`), too many capitals (`FREE`, `NOW`, or mostly upper case), emoji, decorative symbols (★ ✓ ➤), phone numbers in the text (use a call asset), "click here", and duplicate lines.

## Facebook tab: Meta feed ads

### What you get
- A preview card for **every hook × headline combination** (2 hooks and 3 headlines give 6 cards), each labelled like *Hook ii + Headline 3*. Pick a single headline to narrow it down.
- A **See more** cut-off, your image, headline, domain and CTA button on each card.
- An **Angle** picker when you paste several rows.
- An editable "Check what was read" panel, so you can fix anything without touching the source.
- A clear warning naming the row and the missing parts if a row can't be read.

### Input format
Copy one row per angle from your sheet, with six columns:

| Angle | Hook | Headlines | Body | Closing line | Notes |
| --- | --- | --- | --- | --- | --- |
| `A2 Distance` | One hook, or alternatives marked `i)` `ii)` | `1.` `2.` `3.` | Main text | Final line | Not shown in the ad |

Example (columns separated by tabs):

```
A2 Distance	How we help couples stay together in Australia - without the heartbreak of long distance: partner visa support	1. Plan Beyond the Video Calls

2. Less Long Distance, More Us

3. Compare Your Partner Visa Pathway	Video calls are not a life together. We help you plan a partner visa with that in mind. MARN 1688088.	Get your free first chat and plan for more time in the same place.	Familiar language (video calls); Authority (MARN); Benefits (free chat)
```

- **Hooks:** `i)` `ii)` (or `i.` `ii:`) mark alternative hooks, and each one is combined with every headline. Without markers, the whole cell is one hook; blank lines separate alternatives.
- **Headlines:** `1.` `2.` `3.` or `1)`, bullets, or one per line.
- **Columns:** tabs, as copied from Google Sheets or Excel (quoted multi-line cells are handled). If the tabs turned into spaces, 3 or more spaces separate columns.
- **Rows:** each row starts with its angle code (`A1`, `A2`, `T1`…), so line breaks inside cells don't split a row.
- **Header row (optional):** `Angle, Hook, Headlines, Body, Closing line, Notes` in any order. `Primary text` and `CTA` are also recognised.

### Checks
| Rule | Guide |
| --- | --- |
| Primary text (hook + body + closing line) | About 125 characters show before **See more** |
| Headline | 27 recommended. Over 40 is usually cut off (preview truncates it) |
| Text options per ad | Up to 5 primary texts and 5 headlines |

Meta's limits are recommendations rather than hard caps, so going over them is shown in amber, not red.

## Upload spec tab: whole campaigns at once

Preview every Google ad group and Meta ad set in one file, with every combination of each ad.

1. Open the **[reference spec](spec.html)** (linked at the top of the app) and click **Download spec (.md)**.
2. Give the spec and your ads (a sheet, doc or notes) to any LLM with this prompt:
   > Convert my ads into one JSON object that follows the spec in this file exactly. Copy the ad text word for word. Reply with only the JSON.
3. In the **Upload spec** tab, choose or drop the reply as a `.json` file, or paste it and click **Preview**.

The spec is JSON: `google → campaigns → adGroups → ads` and `meta → campaigns → adSets → ads`. Google headlines can be pinned with `{"text": "...", "pin": 1}`. The spec page has field tables, limits, rules for the LLM and a full example, which you can download as `example-spec.json` and load to try it out.

What you get:
- **The whole spec on one page.** The list goes campaign › ad group or ad set › ad, with combinations and problems on each. Every level has a checkbox: turn a single ad (e.g. *A2 Distance*) on or off, or a whole ad group, ad set or campaign. Half-ticked boxes show partial selections, **All** and **None** switch everything, and clicking a name jumps to it. Every ad you turn on is previewed, stacked by group. Each group can be collapsed, and your choice is remembered for that file.
- **Paged combinations.** Each ad shows 12 combinations at a time (or 48, 120, or up to 500 with **Cards per ad**), with Prev, Next and Random page, so a 15-headline ad (32,760 combinations) stays fast. Each ad keeps its page while you edit.
- **Google combinations** follow pinning: every order of 3 different headlines and 2 descriptions, with pinned items only in their position. **Meta combinations** pair every hook with every headline.
- **The same checks** as the other tabs for each ad, plus Meta's button list and Google's headline and description counts.
- **Your own images and videos.** Meta ads can name an `image` or `video` by link or by a path on your computer (e.g. `C:/Ads/creative/a2.mp4`). Choose that folder under **Images and videos**, or drop the files on the tab, and each path is matched to its file by name and folders. Unmatched files are listed. Files never leave your computer; you'll need to choose the folder again after reloading the page.
- **Clear errors.** Broken JSON reports its line and column. Missing or wrong fields are named with their place, e.g. `Google › Search › Partner visa help › ad 1 headline: should be a list [ ]`. Misspelt fields are reported with a suggestion. JSON wrapped in an LLM's explanation or code fence is still read.

### Red pen review

Turn on **✎ Red pen** to review the whole file, then download the final version.

- **Edit any line:** **✎ Edit** opens it in place. You can edit Google headlines, descriptions and paths, and Meta hooks, headlines, body and closing line. The character count updates as you type; press **Save** (or Enter) and the checks, combinations and previews update straight away. Edited lines show the original underneath, with **↺ Undo edit**.
- **Remove a line:** **Remove line** in the editor (or saving it empty) removes a headline, description or hook, along with every combination that uses it. **↺ Restore** brings it back. The body can't be emptied.
- **Mark a combination:** **✓ Select** or **✕ Delete** it, or add a **✎ Comment**.
- **Track progress:** each ad group and ad set shows its marks and edits, and a summary sits above the list.
- **Keep your work:** edits and marks are saved in this browser for that exact file, so a refresh doesn't lose them. **Clear marks** undoes everything.
- **Download final spec (.json)** gives the spec with your edits built in and removed lines taken out. Each ad's `notes` gets a "Red pen review" list covering:
  - every edit, as `"old" → "new"`
  - removals
  - selections, deletions and comments

  So whoever builds the campaign sees exactly what changed. Google and Meta can't block a single combination inside an ad, so selections and deletions are notes rather than structural changes.

## Accuracy

This tool gives an **approximation**. Google chooses which headlines and descriptions appear, and may shorten or drop them. Meta's cut-off points vary by placement, device and font. Limits and policies change, so check them against:

- [Google: About responsive search ads](https://support.google.com/google-ads/answer/7684791)
- [Google Ads editorial policy](https://support.google.com/adspolicy/answer/6021546)
- [Meta Ads Guide](https://www.facebook.com/business/ads-guide)

## Project structure

```
index.html   the whole app: markup, styles and script
spec.html    the reference spec page (its text is also the downloadable .md and example)
tests/       parser, check, spec, red pen and media tests (run in a simulated browser)
README.md    this file
```

## Running the tests

```bash
npm install
npm test
```

## Roadmap ideas

- Export the checked copy as a Google Ads Editor CSV or a Meta bulk-upload sheet
- Keyword insertion `{KeyWord:Default}` and countdown preview
- Sitelinks, callouts and structured snippets previews
- Instagram feed, Stories and Reels placements; carousel and video cards
- Save and share drafts (local storage or a shareable link)
- Dark mode
