# EMBER / COOD — Context Brief for Claude Code

## What this project is
Ember is infrastructure for gamified learning academies. COOD is the first (and only, for now) academy running on it — a gamified coding education platform ("It's All Cood Man!") with anime-themed learning paths, an AI tutor (Jimmy), XP/ranks, and spaced repetition.

**Timeline: 3 days left until demo. Priorities matter more than completeness.**

## Tech stack
- Frontend: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + GSAP
- Backend: Express.js + TypeScript + MongoDB Atlas (Mongoose) + JWT
- AI: Groq API (LLaMA 3.3) for Jimmy
- State: TanStack Query (server data) + React Context (auth-context.tsx, academy-context.tsx)

## Architecture — multi-tenant academies
- `Academy` model: name, slug, ownerId, pathName, plan
- `User` model: role ("student" | "instructor" | "owner"), academyId — every user belongs to exactly one academy
- `Lesson` model: academyId + createdBy — lessons are scoped per academy, compound unique index on {academyId, mdxSlug}
- Currently only ONE academy exists: COOD (slug: "cood"), seeded via `scripts/seedAcademy.ts`
- Instructors are NOT self-registered — only the owner can create instructor accounts via `POST /instructor/create-instructor` (isOwner only). Public registration always creates role: "student".

## Folder structure (frontend)
```
client/src/
├── app/
│   ├── layout.tsx                          — ROOT layout, wraps QueryProvider
│   ├── page.tsx                             — Ember homepage (NOT YET BUILT)
│   ├── academies/
│   │   ├── page.tsx                         — Academy Directory (NOT YET BUILT)
│   │   └── [academySlug]/
│   │       ├── layout.tsx                   — fetches academy by slug, provides AcademyProvider ✅ DONE
│   │       ├── page.tsx                     — academy landing (Hero/PathsSection/FloorMap) ✅ DONE
│   │       ├── login/page.tsx               ✅ DONE, tested working
│   │       ├── register/page.tsx            ✅ DONE, tested working (student only, no role toggle)
│   │       ├── paths/[pathSlug]/page.tsx    — NOT YET BUILT
│   │       └── app/
│   │           ├── layout.tsx               — auth guard + Sidebar ✅ DONE
│   │           ├── dashboard/page.tsx       — role-aware (Student vs Instructor) ✅ DONE
│   │           ├── leaderboard/page.tsx     — NOT YET BUILT (backend route exists: GET /users/leaderboard, academy-scoped)
│   │           ├── profile/page.tsx         — NOT YET BUILT
│   │           ├── lessons/[lessonId]/page.tsx — NOT YET BUILT (student-facing lesson view)
│   │           └── instructor/lessons/
│   │               ├── page.tsx             — "My Lessons" list — NOT YET BUILT (backend route exists: GET /instructor/lessons)
│   │               ├── new/page.tsx         ✅ DONE, tested working
│   │               └── [lessonId]/edit/page.tsx — NOT YET BUILT
├── components/
│   ├── ember/          — EmberSparks.tsx moved here, EmberNavbar/EmberHero NOT YET BUILT
│   ├── academy/         — Hero.tsx, PathsSection.tsx, FloorMap.tsx, HowItWorks.tsx, HeroAtmosphere.tsx, UniverseIcons.tsx, Navbar.tsx — all use GSAP, all "use client" ✅ DONE
│   ├── app/              — Sidebar.tsx ✅, StudentDashboard.tsx ✅, InstructorDashboard.tsx ✅ (written, functional, NOT styled/polished)
│   └── instructor/       — LessonForm.tsx ✅ DONE and working
├── lib/
│   ├── api.ts                — axios instance, auto JWT header injection ✅ DONE
│   ├── auth.ts                — token save/get/remove (localStorage) ✅ DONE
│   ├── auth-context.tsx       — AuthProvider, useAuth() hook ✅ DONE
│   ├── academy-context.tsx    — AcademyProvider, useAcademy() hook ✅ DONE
│   ├── query-provider.tsx     — TanStack Query setup ✅ DONE
│   └── hooks/useUser.ts        — example TanStack Query hook ✅ DONE
```

## Folder structure (backend) — `server/src/`
Fully pivoted and working. Route groups:
- `/auth` — register (student only), login, GET / (checkUser)
- `/academies` — GET / (list), GET /:slug (public, no auth)
- `/lessons` — GET /:house/:floor, GET /:house/:floor/:id (student-facing, scoped by req.user.academyId)
- `/progress` — POST /complete, GET /refreshers, GET /:house (spaced repetition system, untouched by pivot)
- `/users` — GET /me, PUT /me, GET /leaderboard (now academy-scoped)
- `/ai` — POST /chat (Jimmy, Groq-powered, untouched by pivot)
- `/pomodoro` — start/complete/streak (untouched by pivot)
- `/instructor` — GET /lessons (own lessons only), POST /lessons, PUT /lessons/:id, DELETE /lessons/:id (all isInstructor), POST /create-instructor (isOwner only)

Seeded test data: COOD academy, owner@cood.dev / cood123456, 7 test lessons in the "frontend" path floor 0.

## Coding conventions established in this project
- **NEVER use `any` type.** Use `axios.isAxiosError(err)` pattern for catch blocks:
  ```typescript
  } catch (err) {
    if (axios.isAxiosError(err)) {
      setError(err.response?.data?.message || err.response?.data?.error || "Something went wrong. Try again.");
    } else {
      setError("Something went wrong. Try again.");
    }
  }
  ```
- Minimize `"use client"` — only add it where genuinely needed (interactivity, hooks, GSAP). Pages/layouts that just compose other components stay Server Components.
- Design system colors (dark theme, used throughout):
  - Background: #0D0D0D, Surface: #1A1A1A, Border: #2E2E2E
  - Primary gradient: `linear-gradient(135deg, #7C3AED, #E14011)` (purple to ember-orange)
  - Text: #F5F5F5, Muted: #737373
  - Input pattern: `bg-[#1A1A1A] border border-[#2E2E2E] text-white focus:border-[#7C3AED]`
- Backend response shape everywhere: `{ success, message, data }` via `successResponse()`/`errorResponse()` helpers
- All backend routes use Zod validation via `validateBodySchema()`/`validateParamsSchema()` middleware

## PRIORITY for remaining 3 days (in order)
Functionality over polish. The demo story is: register/login → dashboard → (as owner) create a lesson → (as student) see it appear → complete it → see Jimmy work. Everything below supports that story.

1. **`app/academies/[academySlug]/app/instructor/lessons/page.tsx`** — "My Lessons" list for instructors. Backend route already works (`GET /instructor/lessons`). Simple list with edit/delete buttons.
2. **`app/academies/[academySlug]/app/lessons/[lessonId]/page.tsx`** — student-facing lesson view. Needs to fetch lesson by id, show content, mark complete via `POST /progress/complete`.
3. **Jimmy AI panel** — floating button + chat, connects to `POST /ai/chat`. This is the emotional core of the demo — don't skip it if time allows.
4. **`app/academies/[academySlug]/app/leaderboard/page.tsx`** — simple table, fetch `GET /users/leaderboard`.
5. **`app/academies/[academySlug]/app/profile/page.tsx`** — basic user info display.
6. Visual polish pass on StudentDashboard/InstructorDashboard (currently functional but plain).
7. Ember homepage + Academy Directory — LOWER priority. Can be explained verbally in the demo if not built ("Ember is the platform, COOD is the first academy on it") rather than fully built, if time runs out.

## What's explicitly OK to skip / cut if time runs short
- Ember marketing homepage (explain verbally instead)
- Academy directory page (explain verbally instead)
- Path preview pages (`paths/[pathSlug]`)
- Lesson edit page for instructors (creation is enough to prove the concept)
- Memory refresher / flashcard UI (backend logic works, just no frontend)
- Pomodoro widget UI (backend works, no frontend)
- Any GSAP/animation polish beyond what already exists
- Dueling Club (never started, correctly deprioritized from the beginning)

## Known non-blocking issues to leave alone
- User model has unused student fields (rank/xp/completedFloors) on instructor/owner accounts — cosmetic only, doesn't break anything, fix post-demo
- Backend/frontend run on different repos (client + server), not yet deployed to Render/Vercel — deployment should happen once core flow is solid, not before

## Backend .env needed
```
MONGO_URI=<Ember Atlas cluster connection string>
JWT_SECRET=<secret>
TOKEN_EXPIRY=7d
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:3001
GROQ_API_KEY=<key>
```

## Frontend .env.local needed
```
NEXT_PUBLIC_API_URL=http://localhost:3000
```
