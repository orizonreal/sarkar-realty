# Sarkar Realty website

Next.js (App Router), TypeScript and Tailwind CSS. Every page is static. The only server code is the enquiry endpoint, `/api/lead`, and the optional AI helper for the assistant, `/api/assistant`.

## Run it on your computer

Needs Node.js 20.9 or newer.

    npm install
    npm run dev

Open http://localhost:3000. For the real, fast version run `npm run build`, then `npm start`.

| Command | What it does |
|---|---|
| `npm run media` | Turns the files in `assets-source/` into web images. Runs by itself before `dev` and `build` |
| `npm run typecheck` and `npm run lint` | Code checks |
| `npm test` | Browser tests at 360, 390, 768 and 1440px. Run `npx playwright install chromium webkit` once, and `npm run build` first |
| `npm run check:launch` | Lists what is still missing. Fails while anything essential is open |
| `npm run screens` | Saves full-page pictures of every page, the home finder and the assistant in `screenshots/final`. Start the site first |

## Settings

Copy `.env.example` to `.env.local`, or set these in your hosting dashboard.

| Name | Needed | Purpose |
|---|---|---|
| `LEAD_WEBHOOK_URL` | Yes | Google Apps Script web app address, ending in `/exec`. Keep it private |
| `LEAD_WEBHOOK_SECRET` | Yes | The same secret as in the script, 20 characters or more. Keep it private |
| `NEXT_PUBLIC_GA_ID` | No | Google Analytics 4 ID. Nothing loads if empty |
| `NEXT_PUBLIC_META_PIXEL_ID` | No | Meta Pixel ID. Nothing loads if empty |

| `ANTHROPIC_API_KEY` | No | Lets the assistant ask Claude about messages it cannot read. Keep it private |
| `ASSISTANT_DAILY_USD` | No | Most the assistant may spend in a day, per server. 1 US dollar if empty |
| `ASSISTANT_MODEL` | No | `claude-opus-5-6` if empty. `claude-haiku-5-5` costs much less |

Set all of these **before the build**, and build again after changing one. The privacy page changes to match.

## Hidden from Google until it is complete

`lib/launch.ts` lists what must be in place: agent RERA numbers, email, office address and the enquiry settings. Both agent RERA numbers and the address are in `content/company.ts`. While anything on it is missing, every page carries `noindex`, both in the page and as an `X-Robots-Tag` header, and `npm run check:launch` fails. Fill in `content/company.ts` and the settings, then build again. Nothing else needs to be switched.

### Agent RERA dates

Both agent registrations are in `content/company.ts` with their last day: West Bengal until 9 March 2030, Maharashtra until 17 December 2031. `npm run check:launch` warns from 60 days before each one. After a renewal, change the number and date there. Never add the certificates to this project: the repository is public.

### Send enquiries to a Google Sheet

Follow [google-sheet/SETUP.md](google-sheet/SETUP.md). The script to paste is [google-sheet/Code.gs](google-sheet/Code.gs).

The website sends the secret inside the message, never in the address and never to the browser. The script saves the row, reads it back, and only then answers with the enquiry's own ID. The visitor sees "Thank you" only when that ID comes back. Anything else, including a plain "200 OK", counts as failure, and the visitor is offered WhatsApp instead. An alert email that cannot be sent does not stop the enquiry from being saved.

Every form saves the same 18 columns. **Source** shows where the enquiry came from: Top enquiry button, Quick call back, Sara chat, Home form, Contact form, Project page, Home sell section or Sell page. **Need** shows what the person wants, such as Site visit, Video call or Sell a property. Every form first tries again by itself with the same ID, and the script never saves one ID twice, so a double tap or a weak connection gives one row and one email.

`npm test` runs the real `Code.gs` against a small stand-in for Google (`tests/mock-sheet.mjs`).

The spam limit (8 enquiries per visitor in 10 minutes) is held in memory, so each server instance counts separately. If you get heavy spam, add a rate limit rule for `/api/lead` at your host or CDN too. The site reads the visitor address from `x-real-ip` or `x-forwarded-for`, which your host must set.

## Sara, the automated assistant

- She opens only when someone presses a button. Her code and her clips load only then.
- `lib/assistant/sara.ts` decides what her face does: idle, and four expressions that each play once, at least 8 seconds apart. Her still picture is shown while a clip loads, when one fails, and with reduced motion or data saver.
- `lib/assistant/understand.ts` reads a message: spelling mistakes, budgets such as "under 1 cr", and common Hindi and Bengali words in English letters. Add a new word to the lists at the top.
- `lib/assistant/reply.ts` holds every sentence she can say. Facts come from `content/projects.ts`, so a changed price is right in the chat too. She refuses to promise discounts, returns, loan approval or availability, and gives no legal, tax or investment advice.
- Answers such as area and budget are kept in the browser tab only. Conversations are not stored anywhere.

**Optional AI.** With `ANTHROPIC_API_KEY` set, a message the rules cannot read goes to `/api/assistant`. Claude only says which subject, area, size or budget the message is about, from fixed lists. It never writes the answer. Limits: 200 characters a message, 6 messages a minute and 40 a day for each visitor, and the daily spend above. These are counted in memory on each server, so also set a monthly spend limit in the Claude Console. If the AI is slow, refuses or fails, the visitor sees buttons instead. The default model needs 30-day data retention to be on in your Claude Console organisation.

## Add a project

1. Add one entry to `content/projects.ts`. Copy an existing one: TypeScript tells you if a field is missing. Put anything unconfirmed in `toConfirm`, never in the public fields.
2. Make a folder with the same slug in `assets-source/` and add the files:

| File name | Used as |
|---|---|
| `01-front-gate.jpg`, `02-pool.jpg` | Gallery. The first picture leads the project page and the lists |
| A name with `photo` or `actual` in it | A real photograph. **All other pictures are labelled "Artist's impression"** |
| A name with `plan` in it, such as `plan-3-bhk.png` | Floor plan with pinch zoom |
| `captions.json` | For each file name: `caption`, `alt` (what the picture shows), and `group` for floor plans (a tower or size). Write the home type in a plan's caption, such as "3 BHK + 2T": the page sorts plans by it. Its order is the order on the page. Without it, the file name becomes the caption |
| `"hidden"` on a file in `captions.json` | Keeps the picture in `assets-source` but off the site. Used now for five photographs of Rhythm County and the Crown at Aquaview plans that are not for towers T2 and T4. Once the client confirms one, delete its `hidden` line and build again |

Brochures are not published. "Ask for the brochure" opens the enquiry form with the brochure box ticked. A PDF left in the folder is ignored, and `npm run media` says so.

3. Run `npm run build`. The project appears in the banner and cards on the home page, the search, filters, area page, compare page, calculators, assistant, sitemap and forms.

Set `published: false` to hide a project. If you add a project in a new part of the city, add the area to `content/areas.ts` and `content/types.ts`. The budget bands of the search are in `lib/budget.ts`.

## Other content

- Company details, RERA agent numbers, email, address and social links: `content/company.ts`. Values set to `null` are hidden on the site and listed by `check:launch`
- Services: `content/services.ts`. Buyer's guide and its 42 checks: `content/guide.ts`. The ten short guides, each with its official sources: `content/guides.ts`. Area pages: `content/areas.ts`. Menus and footer links: `lib/nav.ts`
- Founder photo: `assets-source/brand/monotosh-sarkar.png`. The build only makes it smaller
- Sara's avatars, still pictures and clips: `assets-source/brand/sara/`, with the same file names
- Home banner: the first picture of each project. Use files at least 1,920px wide
- Luxury service art: add `service-luxury-400.webp` and `service-luxury-800.webp` to `assets-source/art/`

## Put it online

Any host that runs Next.js works.

1. Run `npm run check:launch` and clear the "must fix" list.
2. Push the project to a private Git repository and import it at your host, or run `npm ci && npm run build && npm start` on a Node server behind HTTPS.
3. Set the environment variables, then build and deploy.
4. Send a test enquiry and check that it arrives.
5. Point `sarkar-realty.com` at the host, redirect `www` to it, and submit `https://sarkar-realty.com/sitemap.xml` in Google Search Console.

## Fonts

Headings are in Marcellus and everything else is in Anek Latin, both under the SIL Open Font License (`app/fonts/OFL.txt`). Marcellus has no rupee sign, so never set a price in it. The Anek file contains only the characters the site uses. A new symbol, or an accented letter other than é, will show in a system font until the file is remade.
