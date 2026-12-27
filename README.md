# fy-shyray233

A Markdown-first technical blog. The homepage lists the five latest articles, then short notes and projects. It includes tag archives, code highlighting, a table of contents, light and dark themes, Pagefind search and separate RSS feeds for articles and notes.

## Edit the site

- Edit `content/site.json` to set your name, description and About text. The optional `github` field takes a full profile URL.
- Add one Markdown file in `content/posts` for each article. Use `title`, `description` and `publishDate`. Tags are optional.
- Add a file in `content/notes` for each note. Give it a `title` and a `publishDate`.
- Add a file in `content/projects` for each project. Give it a `title` and a `description`. The optional fields are `stack`, `order`, `repo` and `demo`.
- Use short, lowercase filenames with hyphens. Keep filenames stable to preserve links.

## Preview

Use Node.js 24 and pnpm 11.25.0. Run `pnpm install --frozen-lockfile`, then `pnpm dev`. To test search, run `pnpm build` followed by `pnpm preview`.

## Deploy with Cloudflare Pages

Connect the repository to Pages, select the main branch and set the build command to `pnpm run build`. Use `dist` as the output directory. Set `NODE_VERSION` to `24.14.1` and `PNPM_VERSION` to `11.25.0`. Leave `BLOG_URL` unset for the default Pages address. Once a custom domain serves the site over HTTPS, set `BLOG_URL` to its origin and redeploy to update feeds and canonical links.

## Interactive figures

The optional `experiment` field selects the figure in `src/components/blog/ArticleExperiment.astro`. Its controls are implemented in `public/article-lab.js`. The optional `seriesOrder` field sets the reading order of articles published on the same day. The figures use public configurations and illustrative data.

## Credits

Adapted from [Astro Cactus](https://github.com/chrismwilliams/astro-theme-cactus/tree/a6f7485cf89de38cea647a1809691fd23c4dfb5c) by Chris Williams under the [MIT license](LICENSE). This edition includes a project collection, a new homepage, sample writing, an interactive example and Cloudflare Pages configuration.
