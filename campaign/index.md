---
title: Campaign Frame
layout: default
collection_key: campaign
summary: Everything a GM needs to establish and run a Voyage West campaign.
---
{% assign frame = site.campaign | where: "entry_id", "campaign-frame" | first %}
{{ frame.content | markdownify }}

{% assign ocean = site.campaign | where: "entry_id", "western-ocean" | first %}
{{ ocean.content | markdownify }}

## Creating your own adventures

Use the generator for inspiration, not as a constraint. The Western Ocean has room for things that no table could anticipate.

{% include adventure-generator.html %}

<p><a class="action-link" href="{{ '/adventures/' | relative_url }}">Browse adventures →</a></p>
