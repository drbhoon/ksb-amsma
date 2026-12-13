# AMSMA site audit — 13 December 2026

Not written from reading the code. The site was booted against a real
PostgreSQL database, seeded, and every page was then opened as each of the four
audiences — an actual email-code sign-in for the admin, and real sessions for a
committee member and an enrolled member. What follows is what was observed.

Nothing in this document has been changed on the live site.

---

## 1. The four audiences, and what each can actually reach

| Page | Visitor | Member | Committee | Admin |
|---|---|---|---|---|
| `/`, `/about`, `/committee`, `/membership`, `/contact`, `/privacy` | ✅ | ✅ | ✅ | ✅ |
| `/resources`, `/events`, `/blog` | ✅ | ✅ | ✅ | ✅ |
| `/forum`, `/forum/members` | → login | ✅ | ✅ | ✅ |
| `/portal` (committee dashboard) | → login | → `/forum` | ✅ | → `/portal/admin` |
| `/portal/admin/blog` | → login | → `/portal` | ✅ | ✅ |
| `/portal/admin` and the other five sections | → login | → `/portal` | → `/portal` | ✅ |

Sign-in pages: admin `/portal/admin/login`, committee
`/portal/committee/login`, member `/forum/login`. All three send a six-digit
code; none uses a password.

## 2. Dynamic vs static

**Dynamic — reads the database, can be filled from the admin:**
`/resources`, `/events`, `/blog` and `/blog/[slug]`, the whole forum, every
`/portal/*` page, `/review/[token]`, `/membership/pay/[token]`.

**Static — only changeable by editing code:**
`/` (home), `/about`, `/committee`, `/membership`, `/contact`, `/privacy`.
`/publications` is not a page; it redirects to `/resources`.

**Where content is entered**

| Public page | Filled from | Upload |
|---|---|---|
| `/resources` | `/portal/admin/resources` | PDF file, or a YouTube/Vimeo link |
| `/events` | `/portal/admin/events` | brochure PDF |
| `/blog` | `/portal/admin/blog` | text only |
| `/committee` | **nothing — hardcoded in the page file** | — |

## 3. The navigation faults

### 3.1 Two navigation bars, five duplicated words

This is the one that cost you the afternoon. See `docs/audit/two-navbars.jpg`.

Every admin page lives inside the `(marketing)` route group, so
`app/(marketing)/layout.tsx` puts the **public site header on top of it**. The
result is two rows of navigation, one above the other:

```
HOME  ABOUT  OUR WORK  COMMITTEE  RESOURCES  FORUM  EVENTS  BLOG  MEMBERSHIP   ← public
  Membership applications | Approved members | Resources | Events | Blog | …   ← admin
```

`RESOURCES`, `EVENTS` and `BLOG` appear in both rows and mean different things.
Clicking the upper one takes you to the public page — which carries **no link
back to the admin area at all**. Browser Back is the only way home. That is
exactly what you hit, and it is also why the upload forms looked absent: they
are on the admin page you were being taken away from.

The upload forms do exist and do work. `/portal/admin/resources` renders a
file input; so does `/portal/admin/events`.

### 3.2 A committee member cannot find the blog

`/portal` — the committee dashboard — lists only the applications assigned to
that member. It contains **no link to `/portal/admin/blog`**, so a committee
member has no way of discovering the blog they are entitled to write.

And once on that page, `AdminPortalNav` is rendered only for admins, so a
committee member has **no navigation whatsoever** — the only portal link on the
page is the footer's "Login".

### 3.3 No member route from the login page

`/portal/login` offers two tiles: Committee Login and Admin Login. An enrolled
member choosing either gets nowhere; their sign-in is at `/forum/login`, which
nothing links to.

### 3.4 Signing in is invisible

"Login" appears only in the footer. The header never offers it, and never shows
that you are signed in or as whom.

### 3.5 Admin sections are tabs inside the page body

Against the standing rule: navigation on the left, no tabs in the page body.

### 3.6 Hidden controls

"Add an approved member" is inside a collapsed `▶` block. It reads as absent.

## 4. The members page: two registers, one search box

`/portal/admin/members` shows two different tables:

1. **Register of members** — the `Member` table: subscribing organisations
   admitted through the application process. **Currently empty.**
2. **Managing Committee** — the nine office bearers.

The search box sits above both but filtered only the first. Searching "ramesh"
therefore reported *"No approved members match 'ramesh'"* while Dr Ramesh
Bhatawdekar was listed on the same screen. Nothing was broken; the message was
wrong.

The two groups are genuinely separate in the data: committee members are not
members of the register, and the register is where subscribing companies go.

## 5. Two sources of truth for the Managing Committee

| Where | Form of the name |
|---|---|
| `app/(marketing)/committee/page.tsx` (public page, hardcoded) | "Prof. Dr. T N Singh" |
| `config/committee-members.ts` → database → admin register | "Dr. Trilok Nath Singh" |

Both lists hold the same nine people in the same order, but the names differ
and neither can be edited without a code change. Quorum is 5 approvals of 9;
5 rejections block.

## 6. Sign-in lifetime

Measured: a session was issued expiring in **30.00 days**. This comes from an
uncommitted change in the working tree and is **not live**.

---

## Open questions

1. **Member area.** Is the Forum the whole of a member's experience, or should
   an enrolled member get a dashboard — their own details, membership number,
   subscription expiry, downloads?
2. **Resources and Events.** Public to anyone, or members-only?
3. **Who may publish.** Confirmed earlier: Resources and Events admin-only,
   Blog open to any committee member. Still right?
4. **The public Committee page.** Should it be driven by the database so an
   admin can edit it, instead of being hardcoded?
5. **Are committee members also members?** They are not in the register today.
   Should they be enrolled so they appear there and can use the member side?
6. **Navigation shape.** One signed-in area with a left sidebar, separate from
   the public site header — for all three signed-in roles?
7. **The Forum link in the public header.** A visitor who clicks it is bounced
   to a login. Hide it from visitors, or leave it?
8. **Payments.** Razorpay is still on hold and test mode is on; membership
   cannot complete end-to-end without it. Does that stay for now?
