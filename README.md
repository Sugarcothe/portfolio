# Valentine Eze | portfolio

The personal site of Valentine Eze, Senior Full-Stack Engineer: home, work history, writing (a blog with a newsletter and an RSS feed) and contact. It has a private admin area for posts and subscribers.

It is built with Next.js 16 (App Router), React 19, Tailwind CSS 4 and MongoDB. It has light and dark themes and six languages (English, Spanish, French, German, Italian, Portuguese), plus a command menu (<kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd>).

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in what you need
npm run dev                  # http://localhost:3000
```

The site builds and runs without any environment variables. Without them:

- the writing section shows its empty state;
- the contact form, newsletter and admin area report that they are not configured.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serves the production build |
| `npm run lint` | ESLint |

## Environment variables

All of them are listed, with comments, in [.env.example](.env.example).

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The public address, e.g. `https://example.com`, used for canonical URLs, the sitemap, the feed, social cards and e-mail links. **Set it in production.** The legacy `NEXT_PUBLIC_BASE_URL` is still read as a fallback. The default is `https://valentine.rexaconsult.com`. |
| `MONGODB_URI` | Posts, likes, admin users and subscribers. |
| `MONGODB_DB` | The database for posts and admin users (default `myprofilexyz`). Subscribers stay in the database named in the connection string, where they have always been. |
| `JWT_SECRET` | Signs admin sessions (7 days). |
| `ALLOW_ADMIN_SIGNUP` | The first admin account can always be created. After that, sign-up is closed unless this is `true`. |
| `NEWSLETTER_SECRET` | Optional. It signs unsubscribe links and falls back to `JWT_SECRET`. |
| `EMAIL_USER`, `EMAIL_PASS` | The Gmail account (with an app password) that e-mails subscribers about new posts. |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `_TEMPLATE_ID`, `_PUBLIC_KEY` | The contact form. Template variables: `from_name`, `from_email`, `subject`, `message`. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cover image uploads in the admin editor. |

To make a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

## Editing the content

| What | Where |
| --- | --- |
| Name, role, address, location, time zone, booking link, social links | [lib/site.ts](lib/site.ts) |
| Jobs, projects, certificates, stack, services | [lib/content.ts](lib/content.ts) |
| Every visible sentence, in six languages | [lib/i18n/](lib/i18n/) |
| Portrait and avatar | [public/images/](public/images/) |

Notes:

- **Years of experience** are worked out from `CAREER_START` in `lib/content.ts`, so they never go stale.
- **Translations:** `en.ts` is the source. The other languages must have the same keys, and TypeScript checks this. In headings, `*word*` marks the word set in the italic accent style.
- **Project screenshots:** give a project an `image`, e.g. `"/images/projects/name.webp"` (16:10). Without one, the card shows generated artwork.

## Writing articles

1. Create the first admin account at `/admin/signup`. You are signed in straight away; later, sign in at `/admin/login` (`/admin` takes you there too).
2. Open **Articles**, write the post and check it on the **Preview** tab. A cover image is optional: choose one or drop it on the box, and it is uploaded to Cloudinary when you save. <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>S</kbd> saves.
3. Optionally tick **Email my subscribers** to e-mail everyone on the list once the post is live.

The admin area has four pages:

- **Overview:** article, subscriber and like counts, recent articles and shortcuts.
- **Articles:** the editor, plus the list of published posts to edit, view or delete.
- **Subscribers:** search the list, copy the addresses or export them as CSV.
- **Site content:** which file holds each part of the public site (profile, jobs, projects, translations, images, settings), with live counts. The old `/admin/profile` and `/admin/work` addresses redirect here.

The post's address is taken from its title when it is first published. Editing the post later does not change it, so links that have already been shared keep working.

Articles support a small, safe Markdown subset, rendered without raw HTML:

- headings, lists, quotes, rules and code fences;
- `code`, **bold**, *italic*, links and images.

Plain text works too.

After a post is published, edited or deleted, these pages refresh immediately: the home page, `/writing`, the article, the sitemap and the feed. Otherwise they refresh every five minutes.

## Newsletter and feed

- Readers subscribe from the writing and article pages.
- Every e-mail has a signed unsubscribe link (`/newsletter/unsubscribe`) and a one-click `List-Unsubscribe` header.
- The RSS feed is at `/writing/feed.xml`, and every page advertises it.

## Project structure

```
app/(site)/         public pages: home, work, writing, articles, contact, unsubscribe
app/admin/          admin area (not indexed)
app/api/            route handlers: auth, blog, newsletter, upload
app/*.tsx, *.ts     404 page, social image, sitemap, robots, manifest
components/site/    header, footer, command menu, booking dialog, theme and language controls
components/ui/      shared building blocks
components/views/   the client view of each page
lib/                content, translations, data access, SEO and server helpers
```

## Deploying

The site deploys anywhere that runs Next.js, Vercel being the simplest. Set the environment variables there, with `NEXT_PUBLIC_SITE_URL` set to the production domain.
