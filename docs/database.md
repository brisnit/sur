# Database (Supabase)

Files:

- `supabase/migrations/20261211000001_schema.sql`: enums, 44 tables, constraints and indexes.
- `supabase/migrations/20261211000002_policies.sql`: helper functions, RLS policies, triggers and RPCs.
- `supabase/seed.sql`: roles and permissions, sports, **proposed** reward rules, rewards and stamps. It's generated from the app config, and `tests/unit/seed-sync.test.ts` fails if the two drift apart.
- `supabase/tests/rls.sql`: 33 permission checks.

Run everything against a disposable Postgres:

```bash
npm run test:db     # needs Docker; starts supabase/postgres, applies migrations + seed, runs tests, removes the container
```

Last result: **ALL RLS CHECKS PASSED** (33/33).

## Setting up a Supabase project

1. Create a project and copy the URL, anon key and service role key into `.env.local` (see `.env.example`).
2. `supabase link --project-ref <ref>`, then `supabase db push`. Run `seed.sql` once.
3. Storage: create a private `community-uploads` bucket. Uploads go there with the path `<user_id>/<uuid>`, and a server job strips EXIF/GPS before a moderator sees them. (The demo already strips metadata client-side by re-encoding through canvas.)
4. Auth: enable email OTP. Date of birth is collected at onboarding, and `profiles.is_minor` is derived.
5. Grant the first super admin manually: `insert into user_roles (user_id, role) values ('<uuid>', 'super_admin');`.

## Domains

| Domain | Tables |
|---|---|
| People | profiles, user_roles, role_permissions, follows, blocks, saved_items, notifications |
| Media | sports, athletes, athlete_partnerships, media_assets, series, videos, stories, watch_progress |
| Places & café | locations, menu_items, menu_availability, cafe_orders, cafe_order_items, favorite_orders |
| Retail | products, product_variants, shop_orders, shop_order_items, subscriptions |
| Community | community_posts, post_media, post_moderation, comments, post_reactions, reports, challenges, challenge_entries |
| Events | events, event_registrations |
| Club | reward_rules, rewards, points_ledger, redemptions, stamps, member_stamps |
| Ops | campaigns, audit_log |

## Rules the database enforces

**Community content can't go public without approval.**

- `posts_guard` forces every insert to `status = 'pending'`. Members can't set `status`, `staff_pick`, `recognition` or `reviewed_by`.
- Editing an approved post sends it back to `pending`.
- `region` must be a coarse area name. A check constraint rejects coordinate-like and URL-like values.
- For members under 18 (`author_is_minor`), `region` is always cleared. The app also hides their hometown and limits comments on their posts.
- Read policies:
  - Approved posts are visible to members, subject to blocks and audience.
  - Authors see their own posts in any state.
  - Moderators see everything.
  - Nobody else sees pending, rejected or removed posts.
- Moderation goes through `post_moderation` rows (a note is required for reject, request-changes and remove). The `apply_moderation` trigger updates the post and writes the audit log.

**Athletes.** `athletes_publish_guard` refuses to publish a real athlete (`fictional = false`) without a verified row in `athlete_partnerships`. Demo athletes carry `fictional = true`, and the UI labels them.

**Rewards.**

- `points_ledger` has `unique (user_id, key)`. Keys look like `order:<id>`, `event:<id>`, `challenge:<id>`, so one action can only be rewarded once.
- `award_points()` applies the rule's points and a weekly cap from `reward_rules`. Every rule ships with `status = 'proposed'`.
- `redeem_reward()` checks balance and availability in one transaction.
- Challenges never award points for distance, speed, size or risk. Entries are judged on craft and are moderated.

**Events.**

- `registrations_guard` enforces closed RSVPs, capacity (overflow goes to the waitlist) and age limits on 18+ events.
- `registrations_promote` moves the first waitlisted person up when someone cancels.

**Staff.**

- `has_permission(permission)` reads `user_roles` joined to `role_permissions`.
- Only `roles.assign` can change roles, and nobody can grant `super_admin` through the API.
- `audit_log` can't be updated or deleted, even by the service role (`audit_immutable`).

**Orders.** `cafe_orders.mode` and `shop_orders.mode` are `sandbox | live`. A `live` row requires a provider reference (`square_payment_id` or `shopify_order_id`), so a demo confirmation can never look like a real one.

## Notes

- RLS is enabled but not FORCED. SECURITY DEFINER helpers need to read across rows to answer permission questions, and their EXECUTE is revoked from `anon` and `authenticated` where they're internal-only.
- Test identities are simulated by setting `request.jwt.claims` and `request.jwt.claim.sub`, which is how Supabase's `auth.uid()` reads them.
