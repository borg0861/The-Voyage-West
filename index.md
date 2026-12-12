---
title: A Magnificent, Catastrophic, and Entirely Voluntary Voyage West
---
A Daggerheart campaign of exploration, wealth, fame, and entirely avoidable catastrophes.

## The atlas

{% for section in site.data.sections %}
- [{{ section.title }}]({{ section.key | prepend: '/' | append: '/' | relative_url }})
{% endfor %}
