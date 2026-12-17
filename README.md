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
- One preview card per hook (primary text option), with a **See more** cut-off, your image, headline, domain and CTA button.
- An **Angle** picker when you paste several rows.
- An editable "Check what was read" panel, so you can fix anything the parser got wrong without touching the source.
- Meta's standard CTA buttons (Book Now, Learn More, Sign Up, Get Quote and more).

### Input formats it understands
The expected columns are **angle, hooks, headlines, body, closing line, notes**. Notes are never shown in the ad.

| Format | Notes |
| --- | --- |
| Copied from Google Sheets or Excel | Quoted multi-line cells, tabs and `""` inside cells are handled |
| Plain tab-separated rows | Rows start with `T1`, `T2`, … so multi-line cells stay together |
| Header row | `Angle, Hooks, Headlines, Body, Closing, Notes`, in any order. `Primary text` and `CTA` are recognised |
| Markdown table | `<br>` inside a cell is read as a new line |
| Labelled blocks | `Hooks:`, `Headlines:`, `Body:`, `Closing line:`, `Notes:` |
| Free text | Falls back to finding `i)`, `ii)` hooks and `1.`, `2.` headlines |

Options inside a cell can be marked with `i) ii)`, `1. 2.`, `Hook 1:`, `Headline 1:`, bullets (`-`, `•`), or one per line.

### Checks
| Rule | Guide |
| --- | --- |
| Primary text (hook + body + closing line) | About 125 characters show before **See more** |
| Headline | 27 recommended. Over 40 is usually cut off (preview truncates it) |
| Text options per ad | Up to 5 primary texts and 5 headlines |

Meta's limits are recommendations rather than hard caps, so going over them is shown in amber, not red.

## Accuracy

This tool gives an **approximation**. Google chooses which headlines and descriptions appear, and may shorten or drop them. Meta's cut-off points vary by placement, device and font. Limits and policies change, so check them against:

- [Google: About responsive search ads](https://support.google.com/google-ads/answer/7684791)
- [Google Ads editorial policy](https://support.google.com/adspolicy/answer/6021546)
- [Meta Ads Guide](https://www.facebook.com/business/ads-guide)

## Project structure

```
index.html   the whole app: markup, styles and script
README.md    this file
```

## Roadmap ideas

- Export the checked copy as a Google Ads Editor CSV or a Meta bulk-upload sheet
- Pinning (show H1 only in position 1)
- Keyword insertion `{KeyWord:Default}` and countdown preview
- Sitelinks, callouts and structured snippets previews
- Instagram feed, Stories and Reels placements; carousel and video cards
- Save and share drafts (local storage or a shareable link)
- Dark mode
