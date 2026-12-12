# Staff console guide

Open **`/admin`**. In demo mode the sign-in page lets you choose a role and enter the demo passcode **`sur-demo`**, which is shown on the page and only works when `NEXT_PUBLIC_DEMO_MODE=true`. In production, staff sign in with their Supabase account, and their role comes from `user_roles`.

Sessions last 8 hours. Sign out from the sidebar.

## Roles

| Area | Super Admin | Administrator | Editor | Community Moderator | Café Manager |
|---|:-:|:-:|:-:|:-:|:-:|
| Overview | ✓ | ✓ | ✓ | ✓ | ✓ |
| Moderation, Reports | ✓ | ✓ | | ✓ | |
| Content | ✓ | ✓ | ✓ | | |
| Events | ✓ | ✓ | ✓ | | ✓ |
| Cafés | ✓ | ✓ | | | ✓ |
| Rewards | ✓ | ✓ | | | |
| Campaigns | ✓ | ✓ | ✓ | | |
| Roles | ✓ | | | | |
| Audit log | ✓ | ✓ | | ✓ | |

Sections outside your role aren't shown. Visiting one directly shows "Not part of your role". The server and the database enforce the same rules, so hiding a menu item is never the only protection.

## Moderation (`/admin/moderation`)

Tabs: **Pending**, **Changes requested**, **Approved**, **Removed**. Each card shows the media, caption, the author's age band, audience and region, plus any automatic flags.

| Action | When | Note required |
|---|---|---|
| Approve | It meets the [community guidelines](/guidelines) | No |
| Request changes | Fixable, e.g. it shows a spot name or someone unconsented | **Yes**, and the member sees it |
| Reject | Breaks the guidelines | **Yes** |
| Remove | Something already live needs to come down | **Yes** |
| Restore | Undo a removal | No |
| Recognize / Staff Pick | Approved posts only; awards proposed points once | No |

Approving a post shows it in The Lineup immediately. Every action is written to the audit log.

## Reports (`/admin/reports`)

Members report posts for reasons such as unsafe behavior, location reveals, harassment, spam, rights or minors. Resolve a report with **Mark reviewed** (with an optional note) or **Remove post & resolve**, which needs a note. Suspending an account needs `accounts.suspend`.

## Events (`/admin/events`)

See capacity, registrations and the waitlist. **Close RSVPs** stops new sign-ups at once (the event page says so). Cancellations promote the waitlist automatically.

## Cafés (`/admin/cafes`)

- **Pause ordering** for one café, e.g. if the machine is down. Members can browse but can't check out, and they see your notice.
- **Notice** posts a short message on that café's order menu.

In production, hours and the menu sync from Square.

## Rewards (`/admin/rewards`)

Turn individual rewards on or off. Every value is **proposed** until Sur approves the program. Point values live in `reward_rules`.

## Campaigns (`/admin/campaigns`)

Turn a home-banner campaign live or off. Push and email channels are listed but not connected.

## Roles (`/admin/roles`)

Grant or change a staff role. Super Admin can't be granted from the console; that's a database-only operation, on purpose.

## Audit log (`/admin/audit`)

Who did what, to what, and when, with the note. It's read-only and can't be edited, even by Super Admin.

## Content (`/admin/content`)

An inventory of films, stories, athletes and products, with their demo or real status. Editing happens in Supabase until a CMS is chosen (see [production-readiness.md](production-readiness.md)).
