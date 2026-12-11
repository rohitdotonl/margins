# Margins

Links, passages, and reading notes for margins.rohit.onl. Built with Eleventy.

```sh
npm ci
npm run dev
```

Local preview: http://localhost:8081.

- `npm run build`: production output in `_site`, excluding drafts and future notes.
- `npm run build:preview`: build the same content in `_preview`.
- `npm test`: publishing behavior checks.
- `npm run new -- "Title" "https://example.com/article"`: create a draft.

See [the authoring handbook](docs/authoring/index.md). Cloudflare Workers serves the `_site` build at [margins.rohit.onl](https://margins.rohit.onl/).
