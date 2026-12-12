# A Voyage West

Markdown-first Daggerheart campaign site.

Add Markdown files to `_campaign`, `_locations`, `_characters`, `_adventures`, `_sessions`, or `_rules`. Each file begins with YAML front matter containing a title. Optional summary appears on the section index. Pages may be public even when this repository is private. GM panels are spoiler warnings, not access control.

Local preview: `bundle install`, then `bundle exec jekyll serve`.

Deployment: Settings → Pages → Source → GitHub Actions. Private repository eligibility depends on your GitHub plan.

## Adventures

Create a Markdown file in `_adventures/`. The adventure layout is automatic. The optional overview is public-facing; the entire Markdown body is inside a closed GM spoiler panel.

```yaml
---
title: Example Adventure
summary: A short listing description.
tier: 1
party_size: 6
duration: 2–3 hours
image: /assets/images/adventures/example.webp
overview: |
  A player-facing introduction in **Markdown**.
---

## Adventure Background

GM-only narrative goes here.
```

Omit image and other optional metadata when unavailable.

## Reusable entries

Give a canonical Markdown document in `_characters/`, `_locations/`, `_campaign/`, or `_rules/` a unique, stable `entry_id` within its collection, such as:

```yaml
---
title: Example Harbor
entry_id: example-harbor
summary: A brief description.
---
```

Use the following on its own line, with blank lines before and after, in another Markdown document:

```liquid
{% include entry.html collection="locations" id="example-harbor" %}
```

The entry displays its title, optional artwork, summary, Markdown body, and a link to its canonical page. To show just the linked summary card:

```liquid
{% include entry.html collection="locations" id="example-harbor" mode="summary" %}
```

Use `characters` for NPCs. The ID is explicit and independent of title changes. Missing or duplicate IDs produce a visible unresolved-entry warning. Keep reusable bodies self-contained Markdown; nested Liquid includes are not supported. Do not put sensitive information in shared entries: their canonical pages are public. Adventure bodies are intentionally not embeddable.
