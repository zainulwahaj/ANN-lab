# State table — crs-web (Lab 11 Task 3)

Every piece of state has exactly one home.

| State item | Category | Owner (file) | Why there |
|---|---|---|---|
| Course list, seats, page of results | Server state | `src/features/courses/hooks.ts` (`useCourses`, key `['courses', { department, page }]`) | cached, de-duplicated, refetched; never copied into `useState` |
| My registrations + credit total | Server state | `src/features/registration/useRegistrations.ts` (key `['registrations', regNo]`) | invalidated after register/drop; optimistic updates roll back |
| Users and roles (admin) | Server state | `src/features/admin/RolesManager.tsx` (key `['users']`) | invalidated after a role mutation |
| Department filter | URL state | `?department=` read in `src/app/(app)/courses/page.tsx`, set by `DepartmentFilter.tsx` | shareable, survives reload and Back |
| Current page | URL state | `?page=` read in `courses/page.tsx`, set by `CourseCatalogue.tsx` | same |
| Course code of the detail page | URL state (route param) | `src/app/(app)/courses/[code]/page.tsx` | part of the address |
| Registration form fields + errors | Form state | `react-hook-form` in `features/registration/RegistrationForm.tsx` | validation with zod, server errors mapped with `setError` |
| Profile form fields + errors | Form state | `react-hook-form` in `features/profile/ProfileForm.tsx` | same |
| Server Action result (success / error message) | Form state (server round-trip) | `useActionState(registerCourse)` in `RegistrationForm.tsx` | returned by the action, not stored elsewhere |
| Sidebar collapsed, mobile sheet open | UI state | `useState` in `src/components/shell/AppShell.tsx` | purely visual, local |
| Admin scratch notes, sidebar mount stamp | UI state | `src/features/admin/AdminNav.tsx` | proves the layout is not remounted |
| Theme (light / dark / system) | UI state (persisted) | `next-themes` (`ThemeProvider` in `src/app/layout.tsx`, `ThemeToggle.tsx`) | stored in localStorage, class set before hydration |
| Signed-in user, role, regNo, access token | Auth state | Auth.js session (`src/auth.ts`, `useSession` / `auth()`) | encrypted httpOnly JWT cookie |

Rules followed: a feature folder imports only from `components/ui` and `lib` (never from another feature — the shared registration hooks live in `features/registration` and are consumed by pages and the catalogue through their public file); the only client boundary of the `(app)` layout is `AppShell`.
