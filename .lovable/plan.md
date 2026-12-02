# Keep the site live with the final rankings

The rankings are already frozen at 1 March 2026 and loading from saved data. This plan keeps that as-is and ships the pending SEO fixes.

1. Keep the page showing the saved final ranking table, labelled "最后更新：2026年3月1日". No daily refresh, no YouTube calls.
2. Keep song preview and the World Cup game working on the saved songs.
3. Keep the SEO fixes already made (headings, button labels, share link, World Cup page title/description, sitemap).
4. Check that the page loads the saved songs in the browser, then publish so the live site updates.

## Technical details
- No backend changes; the edge function stays cache-only.
- Google Search Console still needs your sign-in to connect; not part of this plan.
