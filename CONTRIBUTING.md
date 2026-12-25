# Contributing

`data/projects.json` is the list behind the project pages, the projects index, the ventures directory, the sitemap, the JSON-LD, and the project sections of `/llms.txt` and `/llms-full.txt`.

Edit that file, then build.

## Add a project

1. Copy an existing object in `data/projects.json`.
2. Set a new `slug`: lowercase words separated by hyphens. The page is `/projects/{slug}`.
3. Fill the fields below. Do not invent a launch, a partner, a price, or a testimonial.
4. Set `venture_group` and `venture_sort` so it lands in the right group.
5. Set `featured` to `false` unless it should appear on the home page. Featured projects also need `featured_sort` (`1` is first).
6. Build and check:

```bash
npm run build
npm run check
```

## Fields

| Field | Required | What it is |
| --- | --- | --- |
| `slug` | yes | URL id. Lowercase words, hyphens, unique. |
| `name` | yes | Public name. |
| `tagline` | yes | One sentence. Used on cards, the meta description, and JSON-LD. |
| `url` | yes | Public `https://` site, or `null` when there is no public site yet. |
| `status` | yes | `live`, `preview`, `building`, or `parked`. |
| `category` | yes | Grouping on the projects index. Known values are listed below. A new value still renders, after the known ones. |
| `venture_group` | yes | One of `community-media`, `stories`, `robotics-health`, `store-products`, `local`. |
| `venture_sort` | yes | Whole number. Order inside that venture group. Lower comes first. Unique inside the group. |
| `featured` | yes | `true` or `false`. Home page cards. |
| `featured_sort` | when featured | Whole number. Order of the home page cards. Unique among featured projects. |
| `updated` | yes | `YYYY-MM-DD`. Used as the sitemap `lastmod`. |
| `description` | yes | Public paragraph on the project page and in `llms-full.txt`. |
| `facts` | yes | List of public sentences. |
| `faq` | yes | List of `{ "q", "a" }`. Shown on the page and emitted as FAQPage JSON-LD. |
| `roadmap` | yes | Public next-step paragraph. |
| `links` | no | Extra public `{ "label", "url" }` links shown on the project page. |

Known `category` values: `community`, `dating`, `media`, `stories`, `robotics`, `health`, `store`, `games`, `local`, `books`, `tools`.

## Status values

- `live` — there is a site or page someone can open today.
- `preview` — a site is up, and it is not an open public service, or it is a design preview. PlugnOut and Doge and Dollar are previews.
- `building` — the work is real and is not offered to the public yet.
- `parked` — the name is held and the public site is not up.

Do not put a `url` on yournathealth.com, healingontheway.com, or healingontheway.org. Those names have no site. Write the name in the description if you need to, and leave `url` as `null`.

## Internal labels

Staff labels can live in a local `data/projects.internal.json`, keyed by slug. That file is gitignored and is not part of this repository.

```json
{
  "memecorp": "MemeCorp Head"
}
```

The site does not import, render, or serve that file. Do not copy it into `public/`, and do not put `owner_head` back into `data/projects.json`. Do not add `DOMAIN-STATUS.md` or `BUILD-NOTES.md` to the site.

## What stays off the public site

Public pages, JSON-LD, the sitemap, and the llms files are built from `name`, `tagline`, `url`, `status`, `category`, `description`, `facts`, `faq`, and `roadmap`.

Do not put any of these in those fields:

- A legal name, phone number, street address, family or child detail, employer, court matter, a person's health, or private money
- Price, prize, payout, or treasury wording on MemeCorp or Dogecoin Daily
- Writer notes such as "this page does not discuss prices" or "do not mention prizes". Leave the topic out.
- Any social account besides the ones already on the site: X [@memecorpus](https://x.com/memecorpus), X [@dogecoindailydd](https://x.com/dogecoindailydd), the official Samgard account X [@SamgardHQ](https://x.com/SamgardHQ), and the Being and Beings YouTube channel [https://www.youtube.com/@beingandbeings](https://www.youtube.com/@beingandbeings). The Samgard X handle is pending transfer to [@samgard](https://x.com/samgard).

The build drops those writer notes if they are pasted back into a public field. Prefer not to write them.

Contact on the site is `mailto:admin@dogeanddollar.com` only. Do not add a form, a second inbox, a phone number, or a street address.

Do not move staff titles into `description` or `facts`. Leave out idea-ledger notes, house-file notes, renewal notes, cutover plans, and private domain names. Inner Alignment's only public site name is inneralignment.xyz.

The short prose at the top of `/llms.txt` lives in `src/lib/llms.ts`. The project list under it comes from `data/projects.json`. Update the prose only when the shape of that summary changes.
