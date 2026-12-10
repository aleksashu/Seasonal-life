# Working on Seasonal Living

## Where decisions live

- Use Notion as the single source of truth for product management. Read the PRD and both logs before changing product scope or reporting a product decision as current. [Product HQ](https://app.notion.com/p/431f0b37c5fd817aa78df2a869b0eb07) · [PRD](https://app.notion.com/p/431f0b37c5fd81eb8ec5fc00eb1588eb) · [Product Change Log](https://app.notion.com/p/432f0b37c5fd81a4afe9cf9f0397ee97) · [Decision Log](https://app.notion.com/p/431f0b37c5fd81cd92b7cfdf7a558973)
- Use Miro to explore product value, positioning, marketing experiments and business strategy. Record product decisions in Notion. [Miro Product & Business Lab](https://miro.com/app/board/uXjVEEDU1Gw=/?moveToWidget=3458764693078288032)
- Use Figma for interface design and interaction testing. Include the relevant design frame and a verification step in implementation pull requests when the design changes. [Figma screen map](https://www.figma.com/design/7WQELxUoo9uhudv9hmjnQK/Seasonal-life?node-id=19-2)
- Use GitHub as the source of truth for implementation. Keep repository docs aligned with the relevant Notion decisions and link sources when summarizing product requirements.
- The founder owns product decisions. Surface conflicts, pending approvals and proposals in the work you hand back. Update the repository summary after the corresponding decision is recorded in Notion.

## Working in the repository

- Review existing files and `git status` before editing. Preserve unrelated work and write repository documentation in English.
- The current phase is discovery and UX. Keep work within the requested scope. Start implementation or adopt a final stack only after the founder authorizes that work.
- Use Germany-wide positioning with Berlin as the initial testing location. Preserve the six category names and subtitles from the PRD when referring to the current experience taxonomy. See the [design principles](docs/design-principles.md#experience-categories-and-subtitles).
- Keep product decisions, documented requirements, proposals and open choices clearly labeled. See the [requirements](docs/requirements.md) and [architecture notes](docs/architecture.md).
- Follow the privacy and low-pressure principles. Keep real journal entries, photos, backups, credentials and other personal data out of the repository. Use fictional examples for design artifacts.
- Keep product reference docs in `docs/`, versioned prototype artifacts in `prototypes/`, and approved implementation work in `src/`.
