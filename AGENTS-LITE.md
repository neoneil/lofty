# Lofty Lite Product And Engineering Rules

This file is the authoritative specification for the Lofty Lite rebuild. Read it before changing `lofty-lite`. Where it conflicts with historical behavior documented in `AGENTS.md`, this file takes precedence on the Lite branch.

## 1. Branch And Change Safety

- The default and expected working branch is `lofty-lite`.
- `lofty-v5` is the preserved full-product baseline at the point where Lite began its rebuild. Do not modify V5 unless the user explicitly requests V5 work.
- Do not ask which branch to use when the user does not specify one; use `lofty-lite`.
- Confirm the branch before the first edit of a work session.
- Do not automatically commit, push, merge, force-push, reset, or copy Lite changes to V5 or `main`.
- Preserve unrelated user changes in a dirty worktree.
- Use WSL/Linux commands for this repository. Do not write PowerShell project commands.
- Do not delete or destructively migrate Supabase, Auth, Stripe, database, or R2 data without a separate proposal and explicit approval.

## 2. Rebuild Boundary

- Lite is a frontend and product-surface simplification that reuses the working backend, database, Auth, Stripe, R2, question renderers, AI models, prompts, and exam engines.
- Preserve the complete Admin backend and all existing Admin capabilities unless this file explicitly requires an Admin compatibility change.
- Rebuild public pages, student navigation, student dashboards, list pages, access gates, and loading behavior.
- Do not rewrite question detail components or their backend behavior.
- Initially remove unused features from navigation and redirect obsolete routes. Do not delete their tables, APIs, R2 objects, or historical data.
- After Lite is stable, prepare a separate safe-deletion list. Never perform the deletion without explicit approval.

## 3. Product Surfaces

### Public Pages

Keep only these main public surfaces:

- Home
- IELTS courses
- PTE courses
- Exam-preparation articles
- AI membership
- Contact
- Login and registration
- Privacy Policy, Terms of Service, and Refund Policy

Hide other marketing entries while preserving underlying files until cleanup is separately approved.

### Public Navbar

- Brand/Home
- IELTS courses
- PTE courses
- Exam-preparation articles
- AI membership
- Contact
- Login/Register
- After login, replace the auth action with `进入学习中心`.
- Never expose question-bank navigation to logged-out visitors.

### Public Home

- Remove the Three.js globe, orbiting spheres, textures, and decorative 3D scene.
- Build a lightweight, businesslike education homepage that explains IELTS, PTE, Neil, courses, AI membership, contact, and login.
- Prioritize first-paint speed and mobile usability.

## 4. Authentication And Exam Direction

- Preserve Google login, email registration/login, password recovery, logout, Profiles, and current Supabase Auth behavior.
- Email registration must require an IELTS or PTE selection.
- A first-time Google user must complete a one-time IELTS/PTE selection before entering the learning center.
- Existing users are not asked again.
- If `profiles.exam_type` is `null`, treat the account as IELTS.
- Students cannot change their exam direction after registration.
- Only the Admin can change a student's exam direction.
- Changing exam direction changes future navigation and access but must not delete historical data.
- Student-facing browser code must not query Supabase directly. Use protected Server Components, Server Actions, or Lofty API routes.
- Preserve the existing mainland-China-compatible path where the browser does not directly connect to Supabase.

## 5. Account Types

Use exactly these student-facing labels:

1. `普通学员`: registered account without current paid or VIP access.
2. `付费学员`: account with a current unified AI membership purchase.
3. `VIP 学员`: course student whose VIP access is enabled by the Admin.
4. `小马哥`: Admin account.

Display precedence is:

`小马哥 > VIP 学员 > 付费学员 > 普通学员`

- A higher display identity must not erase payment records or lower-priority entitlement dates.
- VIP access can be granted for 30, 90, or 180 days, or until an explicit date.
- Do not provide permanent-unlimited VIP access.
- When VIP expires, restore `付费学员` if paid time remains; otherwise restore `普通学员`.

## 6. Exam-Direction Isolation

- Ordinary, paid, and VIP students may access only the exam in `profiles.exam_type`.
- An IELTS student cannot open PTE question banks, mock tests, or formal courses by changing a URL. The reverse also applies.
- Enforce direction on the server as well as in navigation.
- `小马哥` can access both exam systems.
- Unified membership means one purchase system, not cross-exam access.

## 7. Student Home And Navigation

### Student Home

Show only:

- The IELTS or PTE question-bank entry selected from `profiles.exam_type`
- My Courses
- My Homework
- Contact

Do not show:

- Continue last practice
- Recent practice
- AI entitlement cards
- Achievements
- Study plans
- Complex statistics

### Student Sidebar

Keep:

- Home
- IELTS or PTE question bank
- My Courses
- My Homework
- Downloads
- Exam-preparation articles
- Contact
- Account settings
- Admin entry for `小马哥` only

Do not place grammar, pronunciation, or vocabulary in the Sidebar. They belong under My Courses.

### Responsive Navigation

- Desktop: compact left Sidebar.
- Tablet: collapsible Sidebar.
- Mobile: bottom navigation with Home, Question Bank, Courses, Homework, and Account.
- Put Downloads, Articles, and Contact in a mobile `More` menu.
- Do not retain crowded horizontal question-type navigation on mobile.

## 8. IELTS And PTE Main Entries

### IELTS

Keep exactly five first-level entries:

- Listening
- Reading
- Writing
- Speaking
- IELTS Mock Test

### PTE

Keep exactly five first-level entries:

- Speaking
- Writing
- Reading
- Listening
- PTE Mock Test

Show individual PTE task types only after entering the corresponding skill.

## 9. Logged-Out And Ordinary Access

### Logged-Out Visitors

- May access only public marketing, courses, articles, membership, contact, auth, and policy pages.
- Cannot enter IELTS/PTE question banks, My Courses, Homework, Downloads, mock tests, or practice details.

### Ordinary IELTS Students

Allow only:

- Cambridge 21 Test 1 Listening
- Cambridge 21 Test 1 Reading
- First 5 IELTS Speaking Part 1 questions
- First 5 IELTS Speaking Part 2 questions
- First 10 IELTS Writing Task 2 questions
- The first Cambridge 21 Test 1 Writing Task 1 item

All other IELTS content and IELTS Mock Test remain locked.

Within the free subset, students may play audio, answer questions, and view objective answers. Their work remains browser-local. They cannot upload recordings, save essays to the server, or write attempts to the database unless invoking one of their permitted AI calls.

### Ordinary PTE Students

- May view the complete PTE question bank.
- May play question audio, enter answers, and view correct answers.
- Cannot upload audio or other files without entitled AI access.
- Non-AI practice remains browser-local and does not create attempts or database writes.
- PTE Mock Test remains locked.

### Locked Content

- Show a clear lock state and membership explanation.
- Do not navigate into a locked detail route.
- Server authorization must independently enforce the lock.

## 10. Unified AI Membership

- Remove separate IELTS AI and PTE AI products, clocks, and purchase choices.
- Preserve all current AI models, prompts, score fields, response formats, and task-specific backend behavior exactly as they are.
- Do not migrate or rewrite prompts during the Lite rebuild.
- Ordinary students receive 3 AI calls per Sydney calendar day, shared across the entire allowed exam system and all AI task types.
- Check the quota only when the student submits an AI request. Do not query it on home, Sidebar, menus, or passive page loads.
- Increment usage atomically only after a successful valid AI result. Failed AI calls do not consume quota.
- After the daily allowance is exhausted, show the membership entry.
- Paid students, VIP students, and `小马哥` have unlimited use while their applicable access is active, subject to server-side abuse/rate protection.

### Membership Packages

- 30 days: A$19
- 90 days: A$49
- 180 days: A$89
- Do not offer 7-day or 60-day packages.
- Membership purchases extend the current paid expiry if it is still active; otherwise start from payment fulfillment time.
- Stripe Webhook fulfillment must remain idempotent and must never add time twice.
- The public membership page contains only these three unified cards. Do not split by IELTS/PTE.
- Continue using the existing Stripe Checkout, Webhook, purchase history, and PDF receipt system.

### Membership Entitlements

During paid or VIP access, within the student's exam direction, unlock:

- Full question bank
- All existing AI functions
- Mock tests
- IELTS downloads where applicable
- All formal courses and all TED content applicable to that exam direction

At expiry, return to ordinary access automatically.

## 11. Courses

### Public Course Types

IELTS and PTE each show:

1. VIP one-to-one course
2. 3-5 student small-group course
3. Weekend intensive practice course

- Show course features, suitable students, format, and Contact action.
- Do not display public tuition prices or direct public tuition payment.

### My Courses

Organize into two areas:

1. `我的课程`: formal courses, teaching materials, and TED content.
2. `基础学习`: grammar, pronunciation, vocabulary, and future auxiliary learning tools.

Access:

- All logged-in students may access grammar, pronunciation, vocabulary, and the first TED video.
- Paid and VIP students may access all formal courses and TED content for their exam direction.
- IELTS students see IELTS formal courses; PTE students see PTE formal courses.
- Shared foundation content is available to both.
- `小马哥` sees everything.

## 12. Homework

- Preserve teacher assignments, student submission status, due dates, attachments, marking results, IELTS writing feedback, and expandable homework history.
- Only VIP students receive actual teacher-assigned homework.
- Keep the My Homework entry visible for all logged-in students.
- Ordinary and paid students see a professional explanation of the VIP teaching service and a Contact action instead of fabricated empty assignments.
- Remove points, achievements, leaderboards, and unrelated statistics.

## 13. Downloads

### IELTS

- Preserve the existing Cambridge question and audio download presentation.
- Ordinary students may see download cards but cannot download.
- Paid and VIP students load/generate a download only after clicking.
- Avoid database work on initial page load.

### PTE

- Do not expose existing Admin PDF generation to students.
- Student-facing PTE downloads should direct the student to contact the teacher for materials.
- Keep Admin's existing PTE PDF generation capability unchanged.

## 14. Practice And Question Pages

### Detail Pages

- Preserve every current question-detail renderer, task interaction, audio behavior, answer behavior, previous/next navigation, review panel, dictionary, font controls, AI submission, feedback, database behavior, and backend contract exactly.
- Do not rewrite detail components during the Lite shell rebuild.
- Add only outer access control and standard Loading behavior without changing exercise logic.

### List Pages

- Preserve existing filters, stable ordering, pagination, and data interfaces.
- List-page visual layout, density, lock state, and Loading may be redesigned.
- Locked cards open an entitlement explanation rather than a detail page.
- Keep full-sequence previous/next behavior independent of 15-item list pagination.

### Data Persistence

- Ordinary non-AI practice stays only in the current browser and does not write attempts, files, or recordings to the database/R2.
- For entitled AI work, keep input/browser drafts locally until the user submits.
- Upload answer/audio only on submission.
- After valid AI completion, save the final question, response, score, and feedback using existing formats.
- Do not write on each keystroke, pause, audio play, or other incidental action.
- Preserve browser drafts after failed uploads so the student can retry.
- Mock tests are the exception and keep necessary checkpoint persistence.

## 15. Mock Tests

- Preserve IELTS and PTE mock tests and the current exam engine.
- Only paid students, VIP students, and `小马哥` may enter.
- Preserve timers, module transitions, breakpoint/resume behavior, review status, Admin reports, manual review, score publication, and student reports.
- Ordinary students see a lock explanation and membership action.
- Rebuild only the entry and surrounding shell, not the exam-taking engine.

## 16. Tuition Payment Invitations

- Do not show direct tuition payment publicly or on the membership page.
- Preserve existing Stripe tuition payment and receipt capability.
- Add an Admin-only flow to create a private payment invitation bound to a student account or email, course, amount, expiry, and single-use state.
- Produce a private link and short code that the teacher can send by email or WeChat.
- Require login and verify the bound student, expiration, and unpaid state on the server.
- Successful payment invalidates the invitation and preserves payment, course, receipt, and audit records.
- Send the existing business-style bilingual PDF receipt after successful payment.
- Do not expose the private route in Navbar, Sidebar, public pages, or search/navigation indexes.

## 17. Account Settings

Keep:

- Name, avatar, and email
- Exam direction as read-only for students
- Current account type
- Paid or VIP expiry
- Payment and receipt history
- Password/account security
- A Contact action for account issues

Remove:

- Student-side exam-direction editing
- AI token display
- Monthly usage
- Achievements
- Study plans
- Complex statistics
- Student self-service account deletion

Only `小马哥` can change a student's exam direction.

## 18. Account Deletion

- Students cannot initiate account deletion.
- Preserve and improve the existing Admin student-deletion function.
- Before deletion, show a read-only preview covering Auth, Profile, attempts, homework, mock exams, billing links, recordings, attachments, and user-owned R2 objects.
- After deletion, show execution results and a residual-data audit.
- Retain Stripe records required for legal/accounting audit while minimizing unnecessary personal data.
- Test the complete flow first with the documented test account in `AGENTS.md` when the user explicitly authorizes deletion.

## 19. Articles And Contact

### Articles

- Public and readable without login.
- Keep IELTS/PTE filters.
- Keep the `为什么选择小马哥教育` article permanently pinned.
- Sort all other articles by publication time, not random order.
- Load static summaries/images in the list and defer full article bodies to detail navigation.
- Preserve Admin create, edit, publish, and unpublish controls.

### Contact

- Keep Neil's Chinese and English introduction, WeChat QR code, email, consultation action, Melbourne location, and free one-hour trial/learning-plan explanation.
- Remove complex contact forms and avoid storing low-value inquiry data.

## 20. Notifications, Activity, And Recent Practice

- Remove the student notification bell and all notification polling.
- Do not periodically call `/api/notifications`.
- Remove all Activity Heartbeat calls and periodic online-status database writes across the site.
- Do not use heartbeat for Admin activity decisions.
- Record timestamps only for real events such as login, homework submission, AI submission, payment, and other necessary business actions.
- Remove Recent Practice from home, Sidebar, and student pages.
- Do not query recent-practice history for student navigation.
- Preserve historical records for Admin or detail use; do not delete them.
- Important communication is limited to payment receipts, published mock results, tuition invitations, course/VIP activation, and account-security email.
- Do not send practice, achievement, daily reminder, or marketing-blast email by default.

## 21. Database And I/O Rules

- Security and low database I/O are first-priority engineering constraints.
- Student browser components must never query Supabase database/storage directly.
- Use authenticated server components, Server Actions, or API routes with approved Supabase server helpers.
- Load only small summary fields on initial views.
- Defer essays, transcripts, AI feedback, raw responses, recordings, full reports, and other large fields until explicit selection or expansion.
- Never add `select("*")` to new or changed queries.
- Paginate all growing lists and apply explicit reasonable limits.
- Do not query hidden tabs or locked content on initial load.
- Reuse data already loaded for the page and avoid duplicate requests.
- Prefer static files for existing static content.
- Ordinary browser-local practice must not write database rows.
- Do not perform polling, heartbeat, passive refresh, or speculative database writes.
- Cache shared non-user-specific data where safe, but keep authorization outside shared cache boundaries.
- Future database schema, view, RPC, index, RLS, or migration work requires proposed SQL and explicit user approval.
- Remove the Admin DB query/debug floating panel and its client-side collection logic.

## 22. Data Sources

- IELTS Reading and Listening remain local/static and reuse their existing renderers.
- IELTS Writing and Speaking retain their current sources.
- PTE retains its current database sources plus existing static supplemental questions.
- Images and audio remain on their current local/R2 paths and load on demand.
- Do not migrate question content merely for the Lite rebuild.

## 23. Security Rules

- Security is the highest priority.
- Enforce auth, account type, exam direction, ownership, entitlement, and expiry on the server for every protected page and API.
- Hiding a button is never authorization.
- Protect downloads, AI, mock tests, courses, homework, payment invitations, receipts, and Admin APIs independently.
- Prevent URL, query-string, client-state, and request-body privilege bypasses.
- Keep service-role keys, Stripe secrets, Supabase secrets, R2 secrets, and OpenAI credentials server-only.
- Production logs may include request ID, route, error category, and timing, but must not include passwords, tokens, secret keys, full essays, transcripts, recordings, Stripe payload secrets, or unnecessary personal data.
- Return friendly student errors, not stack traces or raw database errors.
- Development logs may be more detailed but must still never print secrets.

## 24. Visual System

- Businesslike, compact, modern education-product design.
- Support only Light, Dark, and Follow System themes with one consistent brand accent.
- Existing Admin theming may remain unchanged unless compatibility requires adjustment.
- Use real/high-quality relevant images on home and course pages.
- Use clear tables, lists, and toolbars on functional pages.
- Use Lucide icons instead of letter circles where an icon exists.
- Keep card radius at 8px or less unless an existing control requires otherwise.
- Do not add 3D scenes, decorative gradient orbs, floating blobs, or excessive animation.
- Avoid oversized cards, unnecessary whitespace, nested cards, and marketing-style composition inside operational screens.
- Use Simplified Chinese as the main UI language while preserving necessary IELTS/PTE task names and technical English.
- Contact and legal-policy pages retain a simple Chinese/English toggle. Do not build a full locale-routing system.

## 25. Loading And Interaction Feedback

- Every page navigation, question navigation, data load, submission, upload, and Stripe handoff must provide immediate Loading feedback.
- Reuse the project's current Lottie loading animation.
- Disable repeated activation while an action is pending.
- Card-level navigation should show Loading within the activated card without changing another card.
- Clear pending state immediately when returning to a list; a returned list must not show the previous card as loading.
- Detail-page content loading must not leave the task-type navigation card stuck in Loading after content appears.
- Keep animation subtle and commercially polished.

## 26. Responsive Rules

- Mobile-first implementation is required.
- Verify every changed public, student, question-list, course, membership, payment, and settings page on desktop, tablet, and phone.
- Prevent Navbar overlap, horizontal overflow, clipped controls, oversized images, inaccessible overlays, and text overflow.
- Keep existing question-detail behavior intact while ensuring its containing shell works on mobile/tablet.

## 27. Admin Scope

- Preserve the full existing Admin system.
- Required Lite compatibility work:
  1. Replace separate IELTS/PTE AI entitlement management with unified ordinary/paid/VIP access management.
  2. Add private tuition payment invitations.
  3. Keep Admin exam-direction editing.
  4. Preserve Admin student deletion and add complete preview/residual verification.
- Do not broadly restyle or remove unrelated Admin pages.
- Remove the Admin DB query observer/debug UI.

## 28. Route Compatibility

Preserve core routes and bookmarks, including:

- `/ielts/...`
- `/pte/...`
- `/my-courses`
- Existing homework route
- `/downloads`
- `/posts`
- `/membership`
- `/contact`
- `/settings/...`
- `/admin/...`

Use redirects for retired student surfaces rather than creating unnecessary 404s.

## 29. Implementation Order

1. Maintain this Lite Agent and audit code/database impact.
2. Build the four account types and unified authorization layer.
3. Unify AI membership, Stripe packages, and Admin entitlement management.
4. Rebuild public home, Navbar, login, and registration completion.
5. Rebuild student home, Sidebar, tablet navigation, and mobile bottom navigation.
6. Simplify IELTS/PTE hubs and list-page access states.
7. Organize My Courses, My Homework, and Downloads.
8. Add private tuition payment invitations.
9. Remove notification polling, heartbeat, recent-practice surfaces, and DB debug UI.
10. Complete responsive, security, build, and route verification.

## 30. Completion Standard

For every phase:

- TypeScript and production build pass.
- Critical routes do not return 404/500.
- Login, logout, Google first-login completion, and redirects work.
- Test ordinary, paid, VIP, and `小马哥` identities.
- Test IELTS/PTE direction isolation on both UI and direct URLs/APIs.
- Test desktop, tablet, and phone visually.
- Test Loading, duplicate-click prevention, back navigation, and stale pending-state cleanup.
- Introduce no new browser-console errors.
- Introduce no unnecessary database reads/writes.
- Verify the phase before starting the next one.
