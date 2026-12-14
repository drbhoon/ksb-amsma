# AMSMA — access rules and build plan

Drafted 13 December 2026 from Dr Bhoon's decisions. **Nothing here is built
yet.** This is the specification to approve before any code changes.

Companion document: `docs/SITE-AUDIT.md` — what the site does today.

---

## 1. Audiences

Your four categories, plus one that follows from your answers.

| # | Audience | How they get in |
|---|---|---|
| 1 | **Visitor** | No account. Reads public pages. |
| 2 | **Registered visitor** | Free self-service account: email + six-digit code. *(new — see §5.1)* |
| 3 | **Member** | Enrolled per the MoM. Email + code. |
| 4 | **Committee** | One of the nine office bearers. Email + code. |
| 5 | **Admin** | Full rights. Email + code. Granted by another admin. |

Every signed-in session lasts **one month**.

## 2. What each audience can see

| Page | Visitor | Registered | Member | Committee | Admin |
|---|:--:|:--:|:--:|:--:|:--:|
| Home, About, Our Work, Committee | ✅ | ✅ | ✅ | ✅ | ✅ |
| Membership, Contact, Privacy | ✅ | ✅ | ✅ | ✅ | ✅ |
| Events | ✅ | ✅ | ✅ | ✅ | ✅ |
| Blog (read) | ✅ | ✅ | ✅ | ✅ | ✅ |
| Forum — public space | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Resources** | ❌ | ❌ | ✅ | ✅ | ✅ |
| Forum — members' space | ❌ | ❌ | ✅ | ✅ | ✅ |
| Forum — committee space | ❌ | ❌ | ❌ | ✅ | ✅ |
| Member dashboard | ❌ | ❌ | ✅ | ✅ | ✅ |
| Application reviews | ❌ | ❌ | ❌ | ✅ | ✅ |
| Admin sections | ❌ | ❌ | ❌ | ❌ | ✅ |

**Resources leaves the public navigation.** It becomes a membership benefit.

## 3. What each audience can contribute

Everything in this table is **held for admin approval** unless the row says
otherwise. Nothing a non-admin writes appears on the site until an admin
releases it.

| Contribution | Registered | Member | Committee | Admin |
|---|:--:|:--:|:--:|:--:|
| Forum post / new topic (public space) | ⏳ | ⏳ | ✅ direct | ✅ direct |
| Forum post (members' / committee space) | — | ⏳ | ✅ direct | ✅ direct |
| Blog **comment** | ⏳ | ⏳ | ✅ direct | ✅ direct |
| Blog **post** | ❌ | ⏳ | ✅ direct | ✅ direct |
| Resource (document, e-book, video link) | ❌ | ⏳ | ⏳ | ✅ direct |
| Event | ❌ | ⏳ | ⏳ | ✅ direct |

**The committee line, in Dr Bhoon's words (13 Dec):** *"A committee member can
start a chat and blog post without approval. He needs approval only for
upload."* So a committee member writes freely — forum, blog post, blog comment —
and is held for approval only when uploading a **resource or an event**, which
are the two things that put a file on the site. Ordinary members are held for
approval on everything.

⏳ = submitted, hidden, awaits an admin. ✅ direct = published immediately.

**Admin has full rights** — publish anything, edit or delete anything, approve
or reject anything, and grant admin rights to a Managing Committee member.

## 4. What gets built

### 4.1 Navigation — the cause of the afternoon you lost

- A **separate signed-in area** with its own shell. The public site header does
  not appear on it.
- **Left sidebar**, listing only what that role may open. No tabs in the page
  body.
- One clear **"Back to public site"** link, and the reverse: a **"Sign in"** /
  **"My account"** control in the public header, which today has neither.
- `/portal/login` gains a **Member / Visitor** door; today it offers only
  Committee and Admin, so a member has no way in.
- A committee member gets a sidebar with **Blog** in it. Today nothing links
  them to the blog at all.
- No collapsed `▶` blocks hiding a form. Controls are visible or on their own
  page.

### 4.2 One approvals queue

A single admin page listing everything waiting: forum posts, blog comments,
blog posts, resources, events. Each with who submitted it, when, the content,
and Approve / Reject. A count badge in the sidebar so nothing sits unnoticed.

### 4.3 New things that do not exist today

- **Registered visitor accounts** — self-service sign-up.
- **A public forum space** — the existing forum is members-only.
- **Blog comments** — there is no comment feature at all.
- **Member dashboard** — membership number, category, subscription expiry,
  own details, links to Resources, Events and the Forum.
- **Submission forms for members and committee** — today only an admin has any
  way to upload.

### 4.4 Corrections to what exists

- Committee page driven from the database, so an admin can edit it. One
  register, one spelling of every name.
- The members page search covers both registers, and says which it searched.
- Clear per-field errors on the add-member form.
- Session lifetime of one month.

## 5. Consequences of your answers — please confirm

**5.1 A fifth kind of account.** "The public must register and sign in before
posting" means an account that is neither a member nor committee. I have called
it a *registered visitor*: free, self-service, can read public pages, post in
the public forum and comment on blogs — everything held for approval. It gets
no Resources and no members' forum. You described four categories, so I want
your nod on the fifth existing.

**5.2 The members' forum stays private.** The existing forum is described
on-site as "a private place for AMSMA members". Rather than open it, I would
add a **separate public space** alongside it. Members keep their private space;
the public gets its own.

**5.3 Committee writing is free; committee uploads are not.** Settled 13 Dec:
a committee member starts forum chats, writes blog posts and comments with no
approval, exactly as today. Approval applies to them only for resource and
event uploads. Nothing about the committee's present freedom is taken away.

**5.4 Admin rights go to committee members only.** As you confirmed. Someone
outside the nine cannot be made an admin without a further change.

**5.5 Size.** This is a substantial build — five audiences, a moderation
workflow, three features that do not exist, and a navigation rebuild. I would
do it in stages, each one testable:

| Stage | Contents |
|---|---|
| 1 | **Done, live.** Signed-in shell + left sidebar + sign-in links + member door. Fixes the navigation trap. |
| 2 | **Done, live.** Member dashboard; Resources becomes members-only. |
| 3 | **Done.** Approvals queue; member and committee submission forms for resources, events and blog; plus the public **Awards** section (added 13 Dec at your request). |
| 4 | **Done.** Public forum space; blog comments. (Registered visitor accounts were brought forward and are already live.) |
| 5 | **Done.** Committee page from the database; the §4.4 corrections. |

Stage 1 alone removes the problem that has been costing you time.

## 6. Not touched

Razorpay stays on hold and test payments stay on. The Schedule C approval
workflow — sponsor, committee vote, quorum of 5 of 9 — is unchanged. The public
pages' design is unchanged.

## 7. Stage 3, as built — 13 December 2026

**Awards.** A public `/awards` page, built as a copy of Resources: a title,
a summary, a category, and either a PDF upload or a YouTube/Vimeo link. It
takes the slot in the public navigation that Resources left when the library
became a members' benefit. The upload form is literally the same component as
the Resources one, so the two cannot drift apart.

Award categories are: award announcement, nomination form, winners, citation,
photographs, video, other document. Say the word if you want that list changed.

**Who may contribute what.**

| | Resource | Award | Event | Blog post |
|---|---|---|---|---|
| Admin | publishes | publishes | publishes | publishes |
| Committee | **waits** | **waits** | **waits** | publishes |
| Member | **waits** | **waits** | **waits** | **waits** |
| Registered visitor | — | — | — | — |

This follows your rule of 13 December: a committee member writes freely and
needs approval only for an upload. A member in good standing may send all four;
a lapsed member may send none, which matches the library and forum already
being closed to them.

**The queue.** `/portal/admin/approvals` lists everything waiting, oldest
first, with who sent it, when, the text, and a link to read the attached file.
Approve publishes it and dates it from the moment of release. Reject asks for
a reason before it will go through, and the member is shown that reason beside
their submission. A count sits beside Approvals in the sidebar.

**Contributors see where things stand.** `/portal/submit` lists everything
they have sent with its status — waiting, published, or not accepted with the
reason.

**Two faults found while testing and fixed.**

1. An uploaded file was readable on an open URL the moment it was uploaded,
   before anyone had agreed to publish it. The file route now decides from
   what the file is attached to: a waiting item's file is readable only by the
   admin reviewing it.
2. Signing in through the member door and asking for a members' page sent the
   person somewhere else, because the list of permitted destinations was
   written out in three places and only two had been updated. It is now in one
   place, `lib/portal-paths.ts`.

**Also corrected:** the forms now clear only after a *successful* submission,
never after an error — a second click used to create a duplicate.

## 8. Stage 4, as built — 13 December 2026

**A public forum space.** `/forum` is no longer a locked door. Anyone — signed
in or not — may read the open discussion. The members' and committee spaces
are unchanged and stay closed; a space you may not open returns a plain 404
rather than inviting you to sign in as somebody else.

| | Read open | Read members' | Read committee | Post |
|---|:--:|:--:|:--:|:--:|
| Nobody signed in | yes | — | — | — |
| Registered visitor | yes | — | — | open space, **waits** |
| Member (lapsed) | yes | — | — | open space, **waits** |
| Member (current) | yes | yes | — | both, **waits** |
| Committee | yes | yes | yes | all three, direct |
| Admin | yes | yes | yes | all three, direct |

**Blog comments.** Anyone with an account may comment, a registered visitor
included. A committee member's or an admin's comment appears at once;
everyone else's waits. A reader who is not signed in sees the comments and an
invitation to sign in or register.

**What a contributor sees while waiting.** Their own discussion, reply or
comment is visible to them alone, marked *waiting for approval*, so they are
never left wondering whether it arrived. A reply that is still waiting does
not push the discussion up the list, since nobody else can read it.

**Approving a discussion releases the message it opened with**, so an approved
topic is never an empty page.

**The queue now carries all seven kinds** — resource, award, event, blog post,
forum discussion, forum reply, blog comment — with a link to where each was
written. Short messages are shown outright rather than behind a fold.

**`isHidden` is gone.** Forum topics and posts now use the same ContentStatus
as everything else; one boolean could not tell a post waiting for approval
apart from one a moderator had taken down. Hiding maps to REJECTED, showing
back to PUBLISHED, and existing rows kept exactly the visibility they had.

**One fault found while testing and fixed.** A registered visitor who signed
in from a discussion or a blog post was dropped on their account page, having
lost their place: the sign-in only knew how to forward members. Visitors now
have their own list of permitted destinations in `lib/portal-paths.ts`,
beside the members' one.

**Settled, 13 December 2026.** Asked whether members in good standing
should post directly and be moderated afterwards, the answer was: *only
committee members, not other members*. So the rule stands as §3 sets it
out — committee and admin post directly, everybody else waits for the
Secretariat, however long-standing a member they are. Being a member gives
you the members' space to read and write in; it does not make you a trusted
poster. This is deliberate and should not be revisited without instruction.

## 9. Stage 5, as built — 13 December 2026

**The committee page is driven by the register.** `/committee` no longer
carries its own hand-written list of nine people. It reads the
`CommitteeMember` table — the same register that sends the committee their
review links — so a name can only be spelt one way. An admin edits it at
**/portal/admin/committee**: name, office, organisation, photograph, the
order people appear in, and whether they appear at all. Saving renames their
portal account too, and the public page updates at once.

Three of the four §4.4 items were already done in earlier stages and were
re-checked rather than rebuilt: the members page search covers both registers
and says which one matched, the add-member form shows per-field errors, and a
session lasts a month (`PORTAL_SESSION_DAYS`, default 30).

**Eight of the nine lines on the page changed**, because the register spells
names more fully than the page did and carries each person's organisation,
which the page never showed. Nothing was invented: every value already
existed in `config/committee-members.ts`. Anything not wanted can be edited
in the admin page without a deploy.

**Three faults found and fixed, all in the boot path.** The seed runs on every
deploy, so each of these would have struck in production, not in testing:

1. It upserted `name`, `role` and `title` on every boot. An admin's edits
   would have been silently wiped by the next deploy. It now only creates a
   missing office bearer and keeps email and voting rights in step.
2. It matched the portal account on `committeeMemberId`, which is
   `ON DELETE SET NULL`. A removed committee row orphaned the account, and the
   next seed died on the duplicate email — and a failed seed stops membership
   applications. It now matches on the email address and repairs the link.
3. It wrote `role: 'COMMITTEE'`, and renamed the configured administrator
   "AMSMA Administrator". Where one person is both Vice President and site
   administrator, a deploy would have taken their admin rights away and put
   "AMSMA Administrator" on the public committee page. Both now leave a
   committee member's real name and an existing admin's role alone.

**`/committee` is now rendered per request rather than prerendered.** This is
the one deliberate departure from keeping the public pages static. Building it
into static HTML would make `next build` depend on reaching the production
database, which turns a database hiccup into a failed deploy. The query behind
it is cached for an hour and dropped the instant an admin saves, so the cost
is about one database read an hour and an edit still appears immediately. A
change made directly in the database, bypassing the admin page, can take up to
an hour to show.

**Not in scope, deliberately.** Admitting somebody to the Managing Committee
or removing them is a governance act under the Memorandum, not a web edit, so
sign-in addresses and who may vote on applications stay in
`config/committee-members.ts` and need a developer.

## 10. A defect found after Stage 5, and how it was missed

**Forms threw away what people typed.** On any validation error — a title too
short, a missing file, an address already registered — React 19 cleared the
whole form. Somebody who had written a considered forum post and mistyped the
title lost the post. This was live on www.amsma.in through Stages 2, 3 and 4
and affected all eight forms on the site.

React 19 resets an uncontrolled `<form action={…}>` once the action returns.
That is wanted after a successful save, because it stops a second click
sending the same thing twice. After an error it is simply destructive. The
values are now snapshotted as the form is submitted and written back if the
answer was an error (`components/useKeepTyping.ts`); on success the form is
still cleared, so the duplicate-submission guard is unchanged.

**Why it was missed, which matters more than the bug.** `package.json` and
the lockfile pin Next 16.3.5 and React 19.3.0, which is what Railway builds
and runs. The local `node_modules` had Next 14.2.35 and React 18.3.1 — an
install predating the version bump. Every local check of Stages 3, 4 and 5
ran on React 18, where forms do not reset, so the fault could not appear.
The `Failed to patch lockfile` warning printed by every build was exactly
this signal and was read as noise.

Two further things came out of running the real versions:

- `revalidateTag` takes two arguments in Next 16, so Stage 5 **would have
  failed the Railway build**. `updateTag` is used instead, which is also the
  correct call here: `revalidateTag` can serve the old value once more, so an
  admin could save a name and still be shown the one they had just changed.
- The dev server was not hydrating locally, so forms fell back to a native
  POST. Form behaviour must be checked against `next build` + `next start`,
  not the dev server.

**The rule this leaves behind: run `npm ci` before testing, and check the
versions actually loaded.** A warning from the build about the lockfile means
the local tree does not match what production will run.

## 11. Admin rights did not survive a deploy — 14 December 2026

Dr Bhoon gave Dr Ramesh M. Bhatawdekar admin rights at
`/portal/admin/access` and found them gone. Two separate faults in the boot
seed, both reproduced against a real database:

1. **The cause he saw.** The seed wrote `role: 'COMMITTEE'` over every
   committee member's portal account on every boot, so the promotion was
   undone by the next deploy. He could still sign in; the admin menu had
   gone. Fixed in Stage 5 (§9, fault 3) before he asked.
2. **A second fault the Stage 5 fix exposed.** The seed also ran
   `updateMany({ where: { role: 'ADMIN', email: { not: adminEmail } },
   data: { active: false } })` — every admin other than `PORTAL_ADMIN_EMAIL`
   was deactivated on every boot. While fault 1 was demoting people to
   COMMITTEE first, this never matched anyone. Once Stage 5 let the ADMIN
   role survive, it started matching, and the result was worse than before:
   the role was kept but the account was switched off, so the person could
   **not sign in at all**.

The deactivation is now limited to admin accounts with no
`committeeMemberId` — a stand-alone account such as the default
`admin@amsma.in`, left behind when `PORTAL_ADMIN_EMAIL` changes. Since
`/portal/admin/access` can only promote somebody already on the register,
every admin a person deliberately appointed is left alone.

Deploying the fix also repairs the damage without anyone touching the
database: the committee loop sets `active: true`, so the boot that carries
this change restores the locked-out admin.

**The lesson for this codebase: the seed runs on every boot, so it owns
anything it writes.** Any field an admin can edit in the portal must be in
the seed's `create` and out of its `update`, or the next deploy silently
reverses a decision somebody made on purpose. That now applies to the
committee register (Stage 5) and to admin rights.
