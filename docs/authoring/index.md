# Writing for Margins

Margins is for links and reading notes, including passages from books. Notes live in `src/notes/` as portable Markdown. The site is separate from rohit.onl.

## Create a note

Run `npm run new -- "Title" "https://example.com/article"`. Omit the source URL for a book passage. The command creates a timestamp ID and a Markdown draft. Edit the file in any editor, then remove `draft: true` when ready.

```yaml
---
id: 20261210-reading
title: A title for the reading note
date: 2026-12-10T18:30:00+05:30
source: https://example.com/article
---
```

Write commentary below the front matter. Use Markdown `>` for a quotation and include the author/book/page or source attribution. `source` is optional. There are no topic tags. Never change `id` after publication: it determines the permalink `/n/<id>/` and feed identity. Titles and filenames may change without changing that URL. Dates must include an explicit timezone; display dates use Asia/Kolkata. IDs must be unique lowercase letters/digits separated by hyphens.

## Preview and publish

`npm run dev` starts http://localhost:8081 in `_preview`. `npm run build:preview` also writes `_preview`. Production output is kept separate in `_site`. Drafts and future notes are excluded from all output, including individual pages, reading lists, and feeds. Remove `draft: true` to preview your real note. Restart the development server when a scheduled note becomes due. Watch rebuilds preserve valid note, website-group, and pagination pages. After a successful build, routes no longer needed by the published collection are removed. Avoid running `build:preview` while the development server is using the same `_preview` directory; stop it first, or use `build` to validate production output separately.

`npm run build` cleans and writes production output to `_site`. A build with no published notes shows an empty notebook and a valid empty feed. There is no remote fetching during a build. Push to `main` to publish. GitHub Actions runs the tests, builds the site, and deploys `_site` to Cloudflare Workers. Check the **Deploy to Cloudflare** workflow to see whether the update is live.

## Site behavior

The homepage and numbered pages show 10 full entries at a time, newest first. The first page lives at `/` and older pages at `/page/2/`, `/page/3/`, and so on. “Older entries” and “Newer entries” appear only when their destination exists. The introduction appears only on the first page. Numbered pages use “Older entries” as the visible heading and browser title. The homepage and website-group pages use thin gray dividers above entries. Counts exclude drafts and future notes. Website-group pages use the same entry layout as the paginated reading list and omit links back to their own group. Readers reach a website group from its entry pages. Hostnames are lowercased by URL parsing and a leading `www.` is removed; other subdomains remain separate. Notes without a source do not appear in website groups. On the homepage and website-group pages, the entry title opens its full page. The homepage, website-group pages, and individual entry pages show Today, Yesterday, the weekday for other dates in the current Monday-to-Sunday week, or the full date, using Asia/Kolkata. The labels update on page load, with the full date as the fallback without JavaScript. When a source exists, the date is followed by a muted outbound icon that opens the original. Link the original source in the Markdown citation where it reads naturally. Inline text links use plain link styling. Individual entry pages show an unlinked date below the title, followed by “Open original” with an icon and the source group link, such as “2 entries from w3.org”. An entry without a source shows just the date on its full page. Individual entry and website-group footers say “Back” when there is a previous Margins page in the same tab. The Back link skips jumps within the same page. For direct visits and without JavaScript it links to the homepage as “Latest entries”. Entry metadata and footer text use smaller, muted gray type with underlined links; titles and body copy keep the main site’s styling. Source counts use singular “entry” when there is only one. All external HTTP(S) links open in a new tab with `rel="noopener noreferrer"`, including navigation, note bodies, raw HTML anchors, source titles, and feed content. Entry titles and other links within Margins stay in the same tab. The Atom feed at `/feed.xml` contains the latest 30 complete notes, with a related link to the original source. Notes without sources support book excerpts.

The masthead, browser titles, and feed title use “Margins by Rohit”. Metadata and navigation links live in `src/_data/site.js`. The base template in `src/_includes/base.njk` and stylesheet in `src/assets/style.css` are copied from the local rohit.onl repository, with Margins-specific titles, navigation, feed URL, note spacing, and muted metadata. The header navigation contains Subscribe with a small decorative feed icon. The current menu item is bold; the site title links to the homepage. The site uses the same 42rem column, system serif font, and mobile padding as rohit.onl. Standard links use the browser’s default colors. The masthead uses larger, bold text, and entry spacing is tighter on small screens. There is no separate theme or dark-mode palette. Update this handbook when these behaviors change.

## Portability

Markdown, explicit dates, stable IDs, and optional HTTP(S) source URLs form the content contract. No Eleventy template expressions belong in note bodies. A replacement generator should preserve `/n/<id>/`, feed entry IDs, and the Markdown files.

## Initial reading notes

The initial three notes were written during site setup from linked W3C essays and Arthur Conan Doyle’s *A Scandal in Bohemia*. Nine further examples from linked books and essays were added to show how pagination looks with more entries. Commentary is an editorial starting point for Rohit to review. The examples are ordinary entries included in the reading list and feed and can be edited or removed before deployment.

## Subscription page

Subscribe explains that an RSS reader delivers full entries, then shows one feed address and a small “Copy feed link” button with a copy icon when the Clipboard API is available. The button copies the canonical public feed URL, even in local preview. Small live status text immediately beside the button says “Copied” on success, or explains how to copy manually if permission is denied. Without JavaScript or clipboard support, the feed address remains visible and selectable.

## Icons

SVG icons share a 24×24 grid and stroke style in `src/_includes/icons.njk`. Text icons use one shared optical baseline offset, with SVG artwork aligned to the same lower edge and consistent spacing before or after the label. Icon size scales through font size, so the smaller outbound icon inherits the same baseline correction. The Copy button uses the same inline icon alignment and spacing as text links. The icon beside a list entry’s date is a separate, labeled link to the original. Other icons are decorative and their link text describes the destination.

## Public wording

Public labels use “entries”: website counts, back links, subscription copy, and permalink descriptions. The introduction keeps “notes and highlights in the margins” as a description of the content. Internal content paths, collection names, and stable `/n/` URLs are unchanged.
