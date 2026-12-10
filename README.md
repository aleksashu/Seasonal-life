# Seasonal Living

**Small joys. At your own pace.**

Seasonal Living is a personal project that helps people in Germany discover, plan and remember enjoyable everyday experiences. Berlin is the initial testing location. The planned product is a mobile-first progressive web app (PWA).

## Project status

The browser preview combines the seasonal lists and memories from HTML v8.2 and v9 with the four prototype destinations. The usability revision adds first-time setup, inline reflection, a dashboard and a central settings area. Final MVP scope, release language and the production stack remain open. [Current Figma prototype](https://www.figma.com/proto/7WQELxUoo9uhudv9hmjnQK/Seasonal-life?page-id=3%3A2&node-id=35-3&scaling=scale-down&starting-point-node-id=35%3A3) · [Figma screen map](https://www.figma.com/design/7WQELxUoo9uhudv9hmjnQK/Seasonal-life?node-id=38-2)

## Run the preview

From the repository root, run the following command and open [the local preview](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory src
```

- On the first visit, enter the name you want in your greeting and choose a recurring start date for each season. You can revise both in **Settings**.
- In **Today**, select mood and energy directly and fill any of the three pride notes. Changes save automatically.
- In **Explore**, browse seasonal lists, sort each category, or add and edit activities. Tick an activity to record its actual date, notes and photos, or choose **Plan** to schedule it.
- In **Plan**, review a date, save it and export an all-day event to Google Calendar or an ICS file. Calendar export includes the title and planned date.
- In **Journal**, sort and open compact memories or log a new experience. A memory from a plan keeps both dates.
- In **Dashboard**, review experience, plan, check-in and pride counts by month, personal season or year. The period controls let you browse adjacent periods, including seasons spanning two calendar years.

The preview stores data in the current browser and origin. Open **Settings → Data & privacy** to export or restore backups, including backups from HTML v8.2 and v9. Imported entries without an actual date appear as undated memories. The preview uses local storage for photos and is subject to the browser’s storage limits. Settings also includes About, Impressum and Feedback. Publisher details, feedback handling and cloud sync are open.

## Review changes

Comment on the relevant frame in Figma for interface feedback. Use the local preview for behavior and data checks, and track implementation changes in GitHub pull requests. Record product decisions in Notion.

## Where work lives

| Workspace | Responsibility |
| --- | --- |
| [Notion Product HQ](https://app.notion.com/p/431f0b37c5fd817aa78df2a869b0eb07) | Single source of truth for product management, including the PRD, roadmap, backlog, decisions and [Product Change Log](https://app.notion.com/p/432f0b37c5fd81a4afe9cf9f0397ee97). |
| [Miro Product & Business Lab](https://miro.com/app/board/uXjVEEDU1Gw=/?moveToWidget=3458764693078288032) | Product value, audience, marketing experiments, business strategy and organization. |
| [Figma](https://www.figma.com/design/7WQELxUoo9uhudv9hmjnQK/Seasonal-life?node-id=38-2) | Screen designs, maps, clickable prototypes and design feedback. |
| [GitHub](https://github.com/aleksashu/Seasonal-life) | Source of truth for implementation and its technical documentation. |

## Repository map

| Path | Contents |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Working instructions for this repository. |
| [Product brief](docs/product-brief.md) | Audience, positioning, product direction and validation. |
| [Requirements](docs/requirements.md) | Current requirements, acceptance checks, proposals and approval status. |
| [Design principles](docs/design-principles.md) | Experience principles, category subtitles and prototype priorities. |
| [Architecture](docs/architecture.md) | Product constraints, a conceptual model and open technical decisions. |
| [prototypes/](prototypes/) | Reserved for future prototype artifacts that belong in version control. |
| [src/](src/) | Runnable browser preview and its assets. |
