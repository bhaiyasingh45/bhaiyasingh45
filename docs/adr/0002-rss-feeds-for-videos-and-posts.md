# ADR 0002: RSS feeds for YouTube and blog content
**Context:** The site should list videos (with thumbnails, by category) and blog posts without manual updates.
**Decision:** Read the YouTube channel RSS and Medium RSS on the server with hourly revalidation; categorise by keyword.
**Alternatives:** Hand-curated data file (manual upkeep), YouTube Data API (key and quota).
**Consequences:** No API keys. The YouTube feed returns only the latest ~15 videos and Medium ~10 posts. Categories are keyword-based and approximate.
