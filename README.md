# fy-shyray233

A Markdown-first technical blog. The homepage shows published articles in reverse chronological order, with side panels for the author, topics, projects, notes, music and a calendar. It includes tag archives, code highlighting, a table of contents, light and dark themes, Pagefind search and separate RSS feeds for articles and notes.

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

## Homepage

Change the hero and introduction in `src/components/Library.astro`. The winter panorama and robot cover are original AI-generated illustrations in `public/winter.webp` and `public/improver.webp`. The other covers are local SVGs. Edit `src/styles/ice.css` and `src/styles/ice-responsive.css` for the layout.

Replace `public/avatar.webp` with a square image to change the author portrait. The circle is applied in CSS.

Search on the home page includes article titles, summaries, tags, referenced paper titles, author credits and arXiv IDs. The feed displays eight matches per page. Use the magnifying glass in the header for Pagefind. Bookmarks and the effects setting use local storage. The player synthesizes three instrumental pieces on demand with the Web Audio API and stops when leaving the homepage.

## Credits

The DistServe diagram in `public/distserve-fig6.svg` is [Figure 6, DistServe Runtime System Architecture](https://arxiv.org/html/2401.09670v3#S4.F6), by Yinmin Zhong, Shengyu Liu, Junda Chen, Jianbo Hu, Yibo Zhu, Xuanzhe Liu, Xin Jin and Hao Zhang. It is reproduced unchanged from [the arXiv v3 SVG](https://arxiv.org/html/2401.09670v3/architecture.svg) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The figure retains its own license. The source links and figure credits are in [the research index](src/data/research.json), keyed by article slug.

Each image under `public/figures` retains the license of the cited paper, separate from the repository software license. See the corresponding index entry for authorship, original figure location and license terms. Figures are reproduced as published or rendered from the original PDFs. Some are licensed for noncommercial use only. For papers with no explicit reuse license, the article links out to the figure or paper. To add a reading, place a Markdown file in `content/posts` and add its source metadata to the index. Omit `figure.src` for link-only references.

Adapted from [Astro Cactus](https://github.com/chrismwilliams/astro-theme-cactus/tree/a6f7485cf89de38cea647a1809691fd23c4dfb5c) by Chris Williams under the [MIT license](LICENSE). This edition includes a project collection, a new homepage, sample writing, an interactive example and Cloudflare Pages configuration.
