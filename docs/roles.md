# Roles

Ranking: Superuser > Admin > Moderator > User > Guest. Permissions are enforced on the server in `shared/utils/abilities.ts` and in the API routes; the UI only hides buttons.

The table shows the target state of the superuser story (Jira VIPDA-96, AG decisions of 04.11. and 25.11.2026). Rows marked with * differ from `main` until VIPDA-98 to VIPDA-102 are merged; the last column says how.

| Action | Guest | User | Moderator | Admin | Superuser | Today on `main` |
|---|---|---|---|---|---|---|
| View published experiment | yes | yes | yes | yes | yes | |
| View own draft / rejected experiment | - | yes | yes | yes | yes | |
| View foreign experiment in review | - | no | yes | yes | yes | |
| View foreign draft / rejected experiment * | - | no | no | no | yes | superuser: no |
| Create experiment (verified email) | - | yes | yes | yes | yes | |
| Edit or delete own experiment | - | yes | yes | yes | yes | |
| Edit foreign experiment * | - | no | no | no | yes | admin: yes, superuser: no |
| Delete foreign experiment * | - | no | no | no | yes | admin: yes |
| Review experiments | - | no | yes | yes | yes | |
| See owner name and email * | - | no | no | yes | yes | nobody |
| Delete any comment | - | own and on own experiments | yes | yes | yes | |
| Manage users (list, ban, delete) | - | no | no | yes | yes | |
| Change role between User and Moderator | - | no | no | yes | yes | |
| Grant or remove Admin / Superuser * | - | no | no | no | yes | admin: yes for Admin; Superuser not assignable |
| Manage categories, sections, legal pages, start page | - | no | no | yes | yes | |

Rules that are not visible in the table:

- The last superuser cannot be demoted, like the last admin today.
- Before a superuser edits or deletes a foreign experiment, the UI asks for confirmation ("Das ist nicht dein Versuch. Wirklich ändern?").
- The owner gets an inbox notification when someone else edits or deletes their experiment.
- The owner email is only sent in the API response to admins and superusers, never to other roles.

Manual test cases for these rules: [testing/superuser-checklist.md](testing/superuser-checklist.md).
