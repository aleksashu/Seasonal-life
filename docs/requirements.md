# Requirements

This document reflects the Notion PRD and Product Change Log reviewed on 10 December 2026. The founder owns product decisions, and Notion holds their authoritative status. [PRD](https://app.notion.com/p/431f0b37c5fd81eb8ec5fc00eb1588eb) · [Product Change Log](https://app.notion.com/p/432f0b37c5fd81a4afe9cf9f0397ee97)

## Accepted product decisions

**Design before development** is marked Accepted in the Decision Log. The current deliverable is a clickable mobile prototype and usability findings. [Decision Log entry](https://app.notion.com/p/431f0b37c5fd8147af80df5c9466a73a) · [Product HQ](https://app.notion.com/p/431f0b37c5fd817aa78df2a869b0eb07)

The founder confirmed the proposed MVP baseline and the four primary sections for prototyping on 10 December 2026. Final implementation scope and exclusions remain open. [Prototype scope decision](https://app.notion.com/p/432f0b37c5fd81c8812ad953e282367a)

## Current product direction and constraints

- **Germany-first** is the current positioning in the Change Log, Charter and PRD. It supersedes the older Berlin-first MVP entry. Berlin remains the initial test location. [Positioning change](https://app.notion.com/p/432f0b37c5fd81b19d97d3dc7c3abfbb) · [Earlier decision](https://app.notion.com/p/431f0b37c5fd81b3b6e6de537de10d56) · [Project Charter](https://app.notion.com/p/431f0b37c5fd8167b134c1f8f321f4e3)
- **Six categories with motivational subtitles** are the current taxonomy. The PRD also includes **Visit a music festival** as its own Summer starter activity. [Category change](https://app.notion.com/p/432f0b37c5fd819b9996f325e8d674d8) · [Subtitle change](https://app.notion.com/p/432f0b37c5fd81a1b465c9d08a828ac8) · [Festival change](https://app.notion.com/p/432f0b37c5fd81ceacf1c6e4c9c78cfc)
- **Privacy and low-pressure use** are product constraints. Keep check-ins optional, avoid streaks and medical claims, and provide local storage and backup. [Project Charter](https://app.notion.com/p/431f0b37c5fd8167b134c1f8f321f4e3) · [PRD](https://app.notion.com/p/431f0b37c5fd81eb8ec5fc00eb1588eb)

## Documented MVP baseline

These are the product requirements recorded in the PRD. Final founder approval of the MVP requirements and exclusions remains **To do** in the backlog. The checks describe expected outcomes for a future build. [PRD](https://app.notion.com/p/431f0b37c5fd81eb8ec5fc00eb1588eb) · [MVP scope and PRD work package](https://app.notion.com/p/431f0b37c5fd81cb9db5dd3dcc1e41a6)

| Area | Requirement | Future acceptance check |
| --- | --- | --- |
| Mobile experience | Mobile-first PWA and four primary destinations named Today, Explore, Plan and Journal. | Install on iPhone and complete the core flows on a small screen. Review the full screen inventory for the four approved prototype destinations. |
| Explore and seasonal content | Germany-wide starter lists grouped into six categories with subtitles. Show the current season first and let users add and edit activities inline. Allow regional ideas. Include **Visit a music festival** as a separate Summer item. | Open Explore in each season, verify the default and category copy, and add or edit an activity in place. |
| Season boundaries | Winter is January–March, Spring April–May, Summer June–September and Fall October–December. | Verify that the default changes at the start of each defined season, including the year boundary. |
| Plan and export | Store a planned date separately from the actual experience date. Support Google Calendar and ICS export. | Plan an activity and verify that both export paths produce the intended calendar date. |
| Experiences and memories | Log dated experiences, including spontaneous and repeat experiences. Attach notes and multiple photos and show compact memories. | Log an unplanned experience, repeat the same activity on another date, and verify that each memory retains its own date, notes and photos. |
| Optional reflection | Offer dated mood and energy check-ins and up to three daily pride entries. | Skip reflection and continue the main journey. Save optional check-ins and verify the daily limit on pride entries. |
| Local data and backup | Preserve personal data locally and support backing it up and restoring it, including photos. | Verify persistence across reopening and restore a backup with experiences, reflection entries and photos. Review iPhone offline behavior and privacy as part of alpha QA. |

[WBS & Product Backlog](https://app.notion.com/p/431f0b37c5fd8185859cfd1e567d2504) · [UX & Design Specification](https://app.notion.com/p/431f0b37c5fd8103b108d2f3a180e383)

## Proposed and later work

- Mood and energy charts, pride history views, seasonal statistics or reviews, and additional city content are later ideas. Treat chart and seasonal-review elements in the Miro wireframes as explorations. [PRD](https://app.notion.com/p/431f0b37c5fd81eb8ec5fc00eb1588eb) · [Miro roadmap](https://miro.com/app/board/uXjVEEDU1Gw=/?moveToWidget=3458764693004789568)
- Opt-in AI insights are proposed and subject to privacy review and validation. Optional sync and sharing are later possibilities. [AI review decision](https://app.notion.com/p/431f0b37c5fd816d8869e259c1780110) · [Miro roadmap](https://miro.com/app/board/uXjVEEDU1Gw=/?moveToWidget=3458764693004789568)
- The local-first PWA proposal describes an architecture for delivering the local storage and backup requirements. [Architecture notes](architecture.md) · [Local-first PWA decision](https://app.notion.com/p/431f0b37c5fd811e8a28e52e3634fd70)

## Open decisions and founder approvals

| Decision | Open question or approval needed |
| --- | --- |
| MVP and exclusions | Confirm the final requirements and exclusions for implementation in Notion. Clarify whether the six default categories are user-editable or activity editing alone is in scope. |
| Navigation and prototype | Review the screen inventory for the four approved prototype destinations. Confirm the tested prototype and the transition from discovery to development. |
| Reflection and language | Choose mood and energy scales and any required consent interactions. Confirm first-release language and regional content scope. |
| Calendar and privacy | Confirm export behavior and the privacy boundary for user data. Calendar sync, cloud storage, sharing and AI each require a product decision before entering scope. |
| Validation and release | Confirm beta size, dates, budget and launch criteria, then record the launch decision after the personal alpha and friends beta. |

[MVP scope work package](https://app.notion.com/p/431f0b37c5fd81cb9db5dd3dcc1e41a6) · [Information architecture work package](https://app.notion.com/p/431f0b37c5fd81c19b8de82fe147e700) · [Miro validation and open decisions](https://miro.com/app/board/uXjVEEDU1Gw=/?moveToWidget=3458764693004789569) · [Project Charter](https://app.notion.com/p/431f0b37c5fd8167b134c1f8f321f4e3)
