# A Magnificent, Catastrophic, and Entirely Voluntary Voyage West

A Markdown-first Daggerheart campaign sourcebook and browser-based GM toolkit, built with Jekyll and deployed through GitHub Pages.

**[Live campaign website](https://borg0861.github.io/The-Voyage-West/)**

## Authoring reference

- [Site structure](#site-structure)
- [Creating content](#creating-content)
- [Common front matter](#common-front-matter)
- [Reusable includes](#reusable-includes)
- [Adventures](#adventures)
- [Adversaries](#adversaries)
- [Environments](#environments)
- [Encounters](#encounters)
- [Running encounters](#running-encounters)
- [Artwork and links](#artwork-and-links)
- [Preview and deployment](#preview-and-deployment)
- [Troubleshooting](#troubleshooting)

## Site structure

| Directory or file | Purpose |
| --- | --- |
| `index.md` | Homepage content and hero metadata |
| `_campaign/` | Campaign frame, setting and background |
| `_characters/` | PCs, NPCs, peoples and factions |
| `_locations/` | Islands, settlements, landmarks and adventure locations |
| `_adventures/` | Adventure overviews and GM material |
| `_sessions/` | Session logs |
| `_rules/` | Campaign rules and references |
| `_adversaries/` | Canonical Daggerheart adversary definitions |
| `_environments/` | Canonical environment definitions |
| `_encounters/` | Encounter rosters and descriptions; no standalone published pages |
| `campaign/`, `characters/`, etc. | Public collection index pages |
| `_data/sections.yml` | Homepage resource cards and main navigation |
| `_layouts/` | Shared page, collection, adventure and stat-block layouts |
| `_includes/` | Reusable entry, stat-block and encounter templates |
| `assets/images/` | Artwork and decorative assets |
| `assets/css/site.css` | Shared responsive styles and print styles |
| `assets/js/site.js` | Navigation and theme controls |
| `assets/js/encounters.js` | Interactive encounter tracker and local persistence |
| `_config.yml` | Jekyll collections, URLs and default layouts |
| `.github/workflows/pages.yml` | Artwork extraction, Jekyll build and deployment |
| `voyage-west-artwork.zip` | Source archive of section artwork; extracted during deployment |

Adversary and environment indexes are available at [Adversaries](https://borg0861.github.io/The-Voyage-West/adversaries/) and [Environments](https://borg0861.github.io/The-Voyage-West/environments/). They are not currently in the primary navigation.

## Creating content

1. Choose the appropriate underscored collection directory.
2. Create a Markdown file with a lowercase, hyphenated filename, e.g. `_locations/argent-citadel.md`.
3. Start with YAML front matter between two lines containing exactly three hyphens.
4. Write the body in Markdown.
5. Commit and push to the repository. The existing workflow builds and publishes changes to main.

Jekyll creates collection pages and lists automatically. Do not manually duplicate an entry in an adventure or edit generated HTML. Use canonical entries and includes instead.

### Example: location

```markdown
---
title: Example Harbor
entry_id: example-harbor
summary: A bustling harbor at the edge of the Western Ocean.
---

## Appearance

Describe what visitors see.

## Inhabitants

Describe the people and their customs.
```

The same basic structure works for characters, campaign entries, session logs and rules.

## Common front matter

| Field | Type | Requirement | Purpose |
| --- | --- | --- | --- |
| `title` | String | Required for authored content | Display title |
| `entry_id` | String | Required for referenced entries | Stable identifier, unique within its collection |
| `summary` | String | Recommended | Collection card and page introduction |
| `image` | String | Optional | Site-relative artwork path, beginning with `/assets/images/` |
| `image_alt` | String | Optional; recommended for meaningful artwork | Accessible artwork description |
| `layout` | String | Usually omit | Overrides the automatic collection layout |

Use a stable lowercase hyphenated `entry_id`. It need not match the filename, although matching them simplifies maintenance. Changing a title does not break an include; changing an ID does. Changing a filename can change the canonical URL.

Quote YAML strings containing a colon followed by a space, a leading special character, or other YAML-sensitive punctuation. Use spaces, not tabs, for indentation. A multiline Markdown value can be written using `|`.

## Reusable includes

Place Liquid includes on their own lines, with blank lines before and after. Do not indent them as code blocks.

### Full entry

```liquid
{% include entry.html collection="characters" id="kethari" %}
```

Displays the title, summary, optional artwork, Markdown body, and a link to the canonical page. For adversaries and environments it also displays the structured stat block.

### Summary only

```liquid
{% include entry.html collection="locations" id="argent-citadel" mode="summary" %}
```

Displays the linked header and summary without the body or stat block.

| Parameter | Requirement | Accepted value |
| --- | --- | --- |
| `collection` | Required | campaign, characters, locations, rules, adversaries, environments |
| `id` | Required | The target document's entry_id |
| `mode` | Optional | summary; omit for full entry |

Examples using existing content:

```liquid
{% include entry.html collection="characters" id="lord-of-potential" %}
{% include entry.html collection="locations" id="argent-citadel" %}
{% include entry.html collection="adversaries" id="citadel-guard" %}
```

Keep blank lines between consecutive includes in actual Markdown. The last example refers to the provisional playtest guard.

A static entry include does not create an enemy tracker. Use the encounter include for playable instances.

Missing or duplicate identifiers produce a visible diagnostic. Nested Liquid includes inside an embedded entry's body are not supported. Sessions and adventures are intentionally not supported by the generic entry include.

## Adventures

Create a document in `_adventures/`. Its default layout is `adventure`.

| Field | Type | Requirement |
| --- | --- | --- |
| `title` | String | Required |
| `summary` | String | Recommended |
| `tier` | Integer | Optional |
| `party_size` | Integer or descriptive string | Optional |
| `duration` | String | Optional |
| `overview` | Multiline Markdown string | Recommended; introductory synopsis |
| `image`, `image_alt` | Strings | Optional |

```markdown
---
title: Example Expedition
summary: An expedition into an improbable fortress.
tier: 1
party_size: 6
duration: "2–3 hours"
overview: |
  The crew encounters a civilization in desperate need of provisions.
---

## Background

Explain the situation to the GM.

## Important Characters

{% include entry.html collection="characters" id="kethari" %}

## Important Locations

{% include entry.html collection="locations" id="argent-citadel" %}

## Encounter

{% include encounter.html id="argent-citadel-playtest" %}

## Rewards and Consequences

Describe the possible outcomes.
```

The entire adventure body is visible by default. This is a GM-first website, not a player handout. Keep scene instructions, encounters, stat blocks, tactics, objectives, and routine GM notes openly accessible.

### Selective spoiler panels

Use a collapsed panel sparingly for information that should remain undiscovered until the heroes learn it: concealed identities, hidden motives, secret discoveries, unexpected revelations, and similar material. Do not hide entire adventures or routine encounter instructions.

```liquid
{% include spoiler-start.html title="The true identity of the patron" %}

The patron is secretly a rival captain.

- Markdown lists, emphasis, and other ordinary Markdown are supported.
- The title should not itself reveal the secret.

{% include spoiler-end.html %}
```

Place the paired includes on their own lines with blank lines around them. The title is optional and defaults to "GM Secret". Panels are closed by default, work without JavaScript, and can be used in ordinary collection pages as well as adventures. Avoid nesting panels. Do not rely on embedded entry bodies to evaluate nested Liquid includes.

These panels are spoiler warnings, not access control. All published content remains public, including canonical entries. Keep revealed truths out of summaries and panel titles if they should not be immediately visible.

## Adversaries

Create a document in `_adversaries/`. The stat-block layout is automatic. The front matter defines mechanics; the Markdown body can provide appearance, behavior, tactics and other narrative details.

### Field reference

| Field | YAML type | Authoring requirement |
| --- | --- | --- |
| `title` | String | Required: adversary name |
| `entry_id` | String | Required for includes and encounters |
| `summary` | String | Recommended |
| `tier` | Integer | Required for meaningful stat block |
| `role` | String | Required for meaningful stat block, e.g. Standard or Solo |
| `difficulty` | Integer | Supply the adversary's Difficulty |
| `thresholds` | Array of two numbers | Supply Major and Severe thresholds in that order when applicable; omit if not applicable |
| `hp` | Nonnegative integer | Required for tracking HP; supply the actual maximum |
| `stress` | Nonnegative integer | Required for tracking Stress; supply zero if none |
| `attack` | String or number | Supply the attack modifier, preferably quoted with sign |
| `standard_attack` | String | Attack name, range, damage and damage type |
| `motives` | String | Motives and tactics |
| `experiences` | Array of strings | Optional; include modifiers in the strings |
| `features` | Array of objects | Supply applicable features |
| `image`, `image_alt` | Strings | Optional |

Each feature is an object with `name` (string), `type` (string, e.g. Passive, Action or Reaction) and `text` (Markdown string). Use the text for mechanical effects and costs. The current template displays these values; it does not enforce the rules.

### Complete example

The following values are illustrative authoring examples, not balanced game content.

```markdown
---
title: Example Guard
entry_id: example-guard
summary: A disciplined defender of an ancient fortress.
tier: 1
role: Standard
difficulty: 12
thresholds: [5, 10]
hp: 4
stress: 2
attack: "+1"
standard_attack: "Guard's Strike — Melee — 1d6+2 phy"
motives: "Defend the passage, protect allies"
experiences:
  - "Guard +2"
features:
  - name: Hold the Line
    type: Passive
    text: |
      Write the complete mechanical effect here.
  - name: Rally
    type: Action
    text: |
      Write the cost, trigger and effect here.
---

## Appearance

Describe the guard's silhouette, clothing, and equipment.
```

Save this as `_adversaries/example-guard.md` before referencing it. For an existing working definition, see [Citadel Guard (Playtest)](_adversaries/citadel-guard.md).

The present implementation is permissive rather than schema-validated. Required fields above are authoring requirements, not build-time validation guarantees. Missing numeric resource values can produce empty or unusable trackers. Review the rendered output.

## Environments

Create a document in `_environments/`. Environments share the stat-block layout but generally omit adversary-specific fields.

| Field | YAML type | Authoring requirement |
| --- | --- | --- |
| `title` | String | Required |
| `entry_id` | String | Required for references |
| `tier` | Integer | Required for meaningful stat block |
| `role` | String | Environment type, e.g. Exploration, Event, Social or Traversal |
| `difficulty` | Integer | Supply the environment's Difficulty |
| `impulses` | Array of strings | Describe its impulses |
| `features` | Array of objects | Same name/type/text structure as adversaries |
| `summary`, `image`, `image_alt` | Strings | Optional; summary recommended |

```markdown
---
title: Example Fortress
entry_id: example-fortress
summary: An unstable structure charged with mysterious power.
tier: 1
role: Traversal
difficulty: 12
impulses:
  - Obstruct intruders
  - Disrupt safe passage
features:
  - name: Unstable Ground
    type: Action
    text: |
      Describe the mechanical effect and any associated rolls.
---

Describe the environment and its hazards.
```

Save this as `_environments/example-fortress.md` before using the ID. Environment features are currently static references, not interactive countdowns.

## Encounters

An encounter combines canonical adversary definitions, their starting quantities and optional environments. Create a Markdown file in `_encounters/`.

| Field | YAML type | Requirement |
| --- | --- | --- |
| `title` | String | Required |
| `entry_id` | String | Required; unique within encounters |
| `adversaries` | Array of objects | Each object contains id and optional count |
| `environments` | Array of strings | Optional list of environment IDs |

Each adversary group uses `id` to reference an adversary's entry_id and `count` for the number of starting individuals (defaults to one; use a positive integer, maximum 100 initial instances per group in the current tracker). Prefer one group per adversary type.

```markdown
---
title: Assault on the Fortress
entry_id: assault-on-the-fortress
adversaries:
  - id: example-guard
    count: 3
environments:
  - example-fortress
---

The guards attempt to prevent the crew from entering.
```

Save the definitions from the examples above first, then include the encounter in an adventure:

```liquid
{% include encounter.html id="assault-on-the-fortress" %}
```

For a working existing example, see [the playtest encounter](_encounters/argent-citadel-playtest.md) and [its adventure](_adventures/siege-of-the-argent-citadel.md).

Encounter documents are not independently published. Their trackers appear where included. Use a given encounter ID only once on each page; duplicate instances on the same page share a storage key.

## Running encounters

- Find the encounter directly in the adventure body; routine GM material is visible by default.
- Expand a group's stat-block reference when needed.
- Mark or unmark HP and Stress with the resource slots or plus/minus buttons. Values represent marked resources, not remaining resources.
- Record conditions, effects and other reminders in the individual enemy notes.
- Enemies with all HP marked are visually identified as defeated. Full Stress is indicated separately.
- Add reinforcements with the group button. Remove enemies from view or restore removed enemies.
- Adjust the campaign-wide Fear counter from zero to twelve. It persists across encounters on the same browser.
- Reset the encounter to its authored starting configuration when needed; confirmation is required. Campaign Fear is preserved.

Tracker state is saved to browser local storage, scoped to the page URL and encounter ID. Reloading on the same browser normally restores it. Different browsers or devices do not share state. Clearing site data removes it. If browser storage is unavailable, the tracker still works during the current visit but cannot persist changes.

Saved groups are currently identified by their order in the roster. Reset an encounter after changing group order, quantities or adversary definitions to avoid restoring incompatible old state.

### Current limitations

The console calculates marked HP from entered damage and thresholds (optional massive damage), supports manual Vulnerable and Restrained toggles, attack and damage rolls, manually created countdowns and feature-use counters, compact view, encounter JSON export/import, and campaign-wide local Fear. Conditions and feature costs are not automatically enforced. Battle points are an authored roster estimate, not a live balance engine. The provisional Citadel Guard and encounter are for UI testing.

## Artwork and links

Place individual artwork under `assets/images/`, preferably organized by collection (for example `assets/images/characters/`). WebP is recommended for web delivery. Reference the actual committed file:

```yaml
image: /assets/images/characters/example-guard.webp
image_alt: A guard in ornate brass armor.
```

Omit the image field when artwork does not exist. Collection listings fall back to section artwork where available, then the decorative sea chart.

Section artwork is extracted from the source ZIP during the GitHub Actions build. Individual images can be committed directly. Preserve the expected section filenames if replacing the archive.

The site is hosted under `/The-Voyage-West`. Reusable includes generate correct base-URL-aware canonical links. For manual internal links in Markdown, use Liquid's relative_url filter:

```liquid
[The Argent Citadel]({{ '/locations/argent-citadel/' | relative_url }})
```

Avoid hardcoding root-relative links that omit the GitHub Pages base path. In embedded bodies, prefer ordinary self-contained Markdown; nested Liquid evaluation is not guaranteed.

## Preview and deployment

The deployment workflow uses Ruby 3.3 and Bundler. For local preview from the repository root:

```sh
bundle install
bundle exec jekyll serve
```

Open the local URL printed by Jekyll. For a production-style build:

```sh
bundle exec jekyll build
```

The section artwork archive is extracted automatically in GitHub Actions, not by the local Jekyll command. For a faithful local preview, extract its seven section WebP files into `assets/images/sections/`: hero, campaign, locations, characters, adventures, sessions and rules.

GitHub Pages should use **Settings → Pages → Source → GitHub Actions**. Pushes to main trigger the workflow; it can also be run manually. Check the [Actions tab](https://github.com/borg0861/The-Voyage-West/actions) for build and deployment results.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Entry missing from a collection | File is in the correct underscored directory and has valid YAML front matter |
| Unresolved entry warning | Exact collection name, entry_id spelling, and uniqueness |
| Include appears as literal code | Remove indentation and surrounding code fences; place on its own line |
| Missing artwork | File exists, exact case matches, and image path is correct |
| Tracker missing | Encounter include resolves, roster references existing adversaries, JavaScript is enabled |
| HP or Stress has no slots | Adversary defines numeric hp and stress maxima |
| Encounter shows old roster | Reset saved encounter after editing its definition |
| Changes not on live site | Check the latest deployment's commit and conclusion |

All published material is public. Selective GM spoiler panels prevent accidental reading, not deliberate access.

## GM console authoring additions

Adversary optional fields: `damage_dice` is a simple dice expression such as `1d6+2` (separate from descriptive standard_attack); `battle_points` is the authored per-adversary point value. Attack rolls use the existing signed numeric attack field. The encounter may supply `party_size` (or inherit the adventure's party_size); baseline battle-point budget is 3 × party size + 2. The displayed roster total requires points for every group and does not account for special adjustments. The GM adjudicates hits, criticals, special damage rules and all feature costs.

Damage entry uses Major and Severe thresholds, with zero damage marking zero HP. Massive damage is an explicit optional toggle. Countdown and feature-use counters are manually created per adversary or encounter; reset restores their starting value. Compact mode hides secondary notes/counters temporarily. Export/import is per encounter, including campaign Fear, not a whole-campaign backup. Old per-encounter Fear is not migrated; set the shared pool manually on first use. Existing enemy HP, Stress and notes remain in the original storage key. Browser storage remains device-local.

Mechanical unit tests: `node --test script/encounter-rules.test.cjs`. GitHub Actions also checks tracker JavaScript syntax before building.

### Visual countdown clocks

All manually added countdown and feature-use counters display a circular clock, with one segment per step for maxima from 2 to 24 and a continuous progress ring for other maxima. The center shows the remaining count; segments fill clockwise as the counter decreases. Minus advances, plus rewinds, Reset restores the initial value, and zero is labeled Complete. Existing saved counters automatically receive the new presentation without changing their stored values.

## Adventure generator

The [generator](https://borg0861.github.io/The-Voyage-West/adventures/generator/) is linked from Adventures. Five tables (d12 location, d12 character, d10 problem, d20 twist, d12 structure) live in `_data/adventure_generator.json`. Each object has a unique `key`, display `label`, and ordered string array `entries`; die size follows the array length. Results can be rolled together, individually rerolled, manually selected, or locked. Notes and results persist locally; export copies or downloads a Markdown sketch, not a complete adventure or repository commit. Rewards are chosen separately; there is no hook table. Some missing original table entries were reconstructed provisionally; replace them in the data file when the original wording is available. The reference tables are available without JavaScript.

## Content workshop

Open the [Content Workshop](https://borg0861.github.io/The-Voyage-West/workshop/) from Adventures or the footer. Choose a collection, complete the fields, add features or encounter roster groups, write Markdown, and insert existing references or selective spoiler panels. The workshop generates a live Markdown/YAML source preview, validates required fields and basic types, and provides the target repository path. Copy or download the file and commit it manually. It does not write to GitHub, load existing files for editing, upload artwork, or render a full Jekyll preview. Drafts are stored locally, one per collection; the searchable catalog is generated at build time from published entries with entry_id. Unpublished references can be entered manually in rosters. Validation is advisory for unpublished references and existing IDs; exported content still needs review. No credentials are required.

## Repository content audit

Run from the repository root after extracting section artwork (if needed):

```sh
bundle exec ruby script/audit-content.rb
bundle exec ruby script/audit-content.rb --json
bundle exec ruby script/audit-content.test.rb
```

The audit reads all nine Markdown collections and builds an index of stable identifiers and incoming references. Errors block GitHub Pages deployment; warnings do not. Errors cover malformed front matter, duplicate IDs, missing or mistyped required mechanical fields, invalid resource maxima and thresholds, unsupported dice expressions, missing artwork, unresolved literal entry/encounter includes, invalid roster counts, duplicate roster groups, repeated encounter IDs on a page, and unmatched/nested spoiler panels. Warnings identify missing optional IDs, missing artwork alternative text, missing battle-point values, embedded entries with nested includes, and entries with no incoming references. Unreferenced entries may be intentional standalone reference material.

The JSON report includes source locations and target IDs for reference auditing. The auditor supports the documented literal include syntax and ignores fenced code examples; it is not a full Liquid interpreter or HTML link crawler. It does not validate game balance or every possible Daggerheart rule. Content Workshop validation remains an early advisory check; the repository audit is authoritative for publication. Automated audit tests and the audit run after artwork extraction and Ruby setup, before Jekyll builds the website.

## GM-first interface

The GM Tools hub is linked from primary navigation and the homepage. Adventure pages automatically generate a local outline from visible section headings and encounter titles, excluding concealed information and embedded stat blocks. On narrow screens the outline is collapsible. Encounter cards show key statistics, use separate HP and Stress colors, and group less frequent actions in expandable panels; compact mode retains access to clocks and notes. The workshop groups identity, mechanics, descriptive fields and optional artwork, and places narrative editing beside reference search on wide screens. The adventure generator uses a responsive grid. No storage keys, content schemas, or public URLs have changed. Minitest is declared in the Gemfile for the audit tests.

## Shared editorial presentation

GM tool destinations are defined once in `_data/gm_tools.yml`; the homepage, GM Tools hub and Adventures index use `_includes/tool-card.html` for consistent navigation. The homepage separates the illustrated campaign atlas from preparation tools. Use ordinary underlined links in prose, `action-link` for prominent navigation actions, and `reference-link` for compact reference actions. Shared CSS controls spacing, focus states, responsive cards and mobile navigation. Do not add isolated unstyled utility links to section indexes; use the shared tool cards or action styles. No content schemas or saved-state keys changed in this presentation pass.

## Adventure-first site structure (current)

The three primary destinations are Campaign Frame, Adventures, and GM Tools. The campaign frame is a continuous reading page with a collapsed advanced generator. Characters, locations, items, adversaries, environments and encounters belong to adventures through explicit `adventure_ids: [adventure-id]` metadata. Adventures use stable `entry_id` values. The reference library is accessed from Adventures; associated entries display backlinks, and adventure pages list related entries. Items use ordinary title, entry_id, summary, optional image and Markdown body fields. Session logs are retired from publication and authoring. An association may be absent for genuinely shared or unfinished content; the audit warns, rather than blocks, for absence and rejects nonexistent IDs.

`{% include encounter.html id="example-encounter" %}` now renders a launch link, opening the standalone encounter page in a new tab. The source adventure URL is passed so that existing encounter storage keys continue to work when launched from the same adventure. Direct encounter URLs use a separate storage scope. The runner template is `encounter-runner.html`; encounter documents are now published. Clock creation is inline: add a clock, edit the name, select 3/4/5/6/8/10/12 segments and advance or rewind. Changing size preserves elapsed steps where possible. Existing nonstandard clock sizes remain selectable. The generator displays a short assembled idea by default; detailed rolls, locks, notes and export remain under Customize the idea. These conventions supersede older descriptions above.
