# Architecture notes

## Product constraints

Architecture is at the discovery stage. The Charter targets a mobile PWA that works on iPhone and can support a personal alpha without an external database. The PRD calls for local persistence, backup and restore, and Google Calendar and ICS export. The Decision Log marks the local-first PWA approach **Proposed**. Framework, storage, hosting and any backend remain open. [Project Charter](https://app.notion.com/p/431f0b37c5fd8167b134c1f8f321f4e3) · [PRD](https://app.notion.com/p/431f0b37c5fd81eb8ec5fc00eb1588eb) · [Local-first PWA decision](https://app.notion.com/p/431f0b37c5fd811e8a28e52e3634fd70)

## Conceptual data model

These are product concepts from the Miro discovery model. Evaluate their boundaries during prototype and technical review. [Miro data model](https://miro.com/app/board/uXjVEEDU1Gw=/?moveToWidget=3458764693004789566)

| Concept | Information and relationships |
| --- | --- |
| Starter content | Germany-wide seasonal ideas with optional regional additions. Keep starter templates separate from personal data. |
| Activity | A title, category, season and recurrence attribute. The same activity can be planned or experienced more than once. |
| Plan | An activity and its planned date. Optional time is a discovery proposal. |
| Experience | An activity and actual date, with optional notes and multiple photos. Logging can start from a plan or directly from a spontaneous experience. |
| Daily reflection | A date with optional mood and energy and up to three pride entries. |

## Data boundaries to validate

- **Device storage.** Evaluate local storage and photo handling on iPhone against persistence, capacity and offline behavior. The exact offline scope remains open.
- **Backup and restore.** Verify that a backup can restore activities, plans, experiences, photos and reflections. Decide the format and how users will understand the file's contents before export or import. [Backup work package](https://app.notion.com/p/431f0b37c5fd814f81bcf95fc2d1d872)
- **Calendar export.** Evaluate a user-initiated Google Calendar link and an ICS export, including import into Apple Calendar. Confirm which plan details leave the app. Calendar sync remains open. [PRD](https://app.notion.com/p/431f0b37c5fd81eb8ec5fc00eb1588eb) · [Miro MVP scope](https://miro.com/app/board/uXjVEEDU1Gw=/?moveToWidget=3458764693004789567)
- **Personal data.** Treat notes, photos and reflections as private. Define what stays on the device and what a person can explicitly export. Review consent and data handling before any optional sync, sharing or opt-in AI is considered for implementation. [Miro product principles](https://miro.com/app/board/uXjVEEDU1Gw=/?moveToWidget=3458764693004789562) · [Miro validation and open decisions](https://miro.com/app/board/uXjVEEDU1Gw=/?moveToWidget=3458764693004789569)

## Decisions before implementation

| Decision | Evidence or approval needed |
| --- | --- |
| Alpha architecture and final stack | After prototype review, assess PWA behavior on iPhone, local persistence, photo handling and offline needs. The founder decides whether to proceed with the local-first proposal and authorizes implementation scope and stack selection. |
| Storage and backup | Validate restore fidelity including photos, and agree on the backup format and privacy behavior before implementation. |
| Calendar integration | Confirm the Google Calendar and ICS export paths, date and time behavior, and whether sync stays outside the release. |
| Hosting and accounts | Decide hosting after scope and privacy review. Add a backend or accounts only if the approved scope calls for them. |

Record product and scope decisions in [Notion Product HQ](https://app.notion.com/p/431f0b37c5fd817aa78df2a869b0eb07). Record technical decisions and their implementation in GitHub once the relevant work is approved.
