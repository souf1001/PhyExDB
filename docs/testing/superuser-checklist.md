# Manual test checklist: superuser role (VIPDA-96)

Run locally against a freshly seeded database (`npm run dev`, seeds run on start). Seed accounts: `user@test.test` (owns all seed experiments), `moderator@test.test`, `admin@test.test`, `superuser@test.test`; passwords are in `server/seeds/user.ts`. Run all cases after VIPDA-98 to VIPDA-102 are merged, and again before each AG demo.

For API checks open the browser dev tools, tab Network, and look at the response of the named request.

Result per case: OK / not OK, date, tester. A "not OK" becomes a Jira task with label `bug`, linked to VIPDA-96.

## Roles

| # | Precondition | Steps | Expected | Result | Date | Tester |
|---|---|---|---|---|---|---|
| R1 | Logged in as superuser | `/users`, set a user's role to Admin, then to Superuser, then back to User | Each change is saved and shown after reload | | | |
| R2 | Logged in as admin | `/users`, open the role menu of a normal user | Only User and Moderator are offered; switching works | | | |
| R3 | Logged in as admin | `/users`, row of an admin or superuser | Role cannot be changed (no menu) | | | |
| R4 | Logged in as admin | Send `PUT /api/users/<id>/role` with `{"role":"ADMIN"}` (e.g. from the dev tools console with `fetch`) | 403, role unchanged | | | |
| R5 | Only one superuser in the database, logged in as superuser | Change your own role to Admin | 400 "Cannot demote the last superuser", role unchanged | | | |
| R6 | Logged in as superuser | Open `/users` and the admin area in the profile | Both are visible like for an admin | | | |

## Viewing experiments

| # | Precondition | Steps | Expected | Result | Date | Tester |
|---|---|---|---|---|---|---|
| V1 | As `user@test.test` create an experiment and keep it as draft; copy its URL | Log in as superuser, open the URL | Experiment is shown | | | |
| V2 | Same draft as V1 | Open the URL as moderator, as admin, and logged out | 403 or not found page, no content | | | |
| V3 | An experiment in review, one rejected, one published | Open each as superuser | All three are shown | | | |

## Editing and deleting foreign experiments

| # | Precondition | Steps | Expected | Result | Date | Tester |
|---|---|---|---|---|---|---|
| E1 | Logged in as superuser, published experiment of `user@test.test` | Click Edit | Dialog "Das ist nicht dein Versuch. Wirklich ändern?" with Abbrechen and Bestätigen | | | |
| E2 | Dialog from E1 open | Click Abbrechen | Nothing changes, editor does not open | | | |
| E3 | Dialog from E1 open | Click Bestätigen, change the title, save | Change is visible on the published experiment right away | | | |
| E4 | Logged in as superuser, foreign experiment | Delete it, confirm the dialog | Experiment is gone from the list and its URL | | | |
| E5 | Logged in as admin, foreign experiment | Look for Edit and Delete | No buttons | | | |
| E6 | Logged in as admin | Send `PUT /api/experiments/<slug>` and `DELETE /api/experiments/delete/<id>` for a foreign experiment | 403 for both, experiment unchanged | | | |
| E7 | Logged in as moderator and as `user@test.test` (not owner of the target) | Same requests as E6 | 403 for both | | | |
| E8 | Logged in as admin who owns an experiment | Edit and delete own experiment | Works without the foreign-experiment dialog | | | |
| E9 | Logged in as superuser | Open `/experiments/does-not-exist` and send `DELETE /api/experiments/delete/<random uuid>` | 404 | | | |

## Notifications

| # | Precondition | Steps | Expected | Result | Date | Tester |
|---|---|---|---|---|---|---|
| N1 | Superuser edited an experiment of `user@test.test` (E3) | Log in as `user@test.test`, open `/inbox` | Entry "Dein Versuch wurde geändert" with link to the experiment | | | |
| N2 | Superuser deleted an experiment of `user@test.test` (E4) | Same as N1 | Entry "Dein Versuch wurde gelöscht" | | | |
| N3 | `user@test.test` edits own experiment | Open `/inbox` | No new entry | | | |

## Owner contact

| # | Precondition | Steps | Expected | Result | Date | Tester |
|---|---|---|---|---|---|---|
| C1 | Logged in as superuser, then as admin | Open a foreign experiment | Box "Eigentümer:in" with name and mailto link of the owner | | | |
| C2 | Logged in as user, as moderator, and logged out | Open the same experiment; in Network check the response of `/api/experiments/<slug>` | No box; response has `"owner": null` and no email of the owner | | | |
| C3 | Experiment whose owner account was deleted, logged in as superuser | Open it | Box shows "Konto gelöscht" | | | |

## No new rights for User and Moderator

| # | Precondition | Steps | Expected | Result | Date | Tester |
|---|---|---|---|---|---|---|
| U1 | Logged in as user and as moderator | Run V2, E6, E7, C2 again for these roles | Same results as before the story: no access to foreign drafts, 403 on foreign edit and delete, no owner email | | | |

## Demo for the AG meeting (about 5 minutes)

1. Log in as superuser, open `/users`, make an account Admin. Show that the admin account can only switch User and Moderator.
2. As superuser open a foreign draft that nobody else can see.
3. Open a foreign published experiment: the owner box with name and email is shown.
4. Click Edit: the confirmation dialog appears. Confirm, change the title, save; the change is live.
5. Switch to the owner account, open `/inbox`: the notification is there.
6. As admin open the same experiment: owner contact yes, Edit and Delete no.

After the demo, note the AG's verdict in VIPDA-96 ("Abgenommen vom AG").
