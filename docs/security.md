# MEEDO Market System — Security Implementation Document (SID)

**Project:** MEEDO (Market Space Rental and Vendor Profiling System)  
**Scope:** Complete codebase analysis of this repository (`MEEDO-Market-System`)  
**Stack (verified):** Laravel 12 · React + Inertia.js v2 · MySQL · Laravel Fortify (session auth)  
**Analysis date:** 2026-07-18  
**Method:** Evidence-only. No assumed controls. Missing items are marked **NOT IMPLEMENTED**.

---

## 1. Executive Summary

MEEDO is a **server-rendered Inertia SPA** with a **Laravel session-cookie authentication** model (Laravel Fortify). It is **not** an OAuth/JWT/Sanctum token API product in its current form.

| Finding                                     | Verdict                                                                                                                                   |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Primary auth technology                     | **Laravel Fortify + session guard (`web`)**                                                                                               |
| API token auth (Sanctum / Passport / JWT)   | **NOT IMPLEMENTED** (`composer.json` has no Sanctum/Passport/JWT)                                                                         |
| React Native / Expo mobile app in this repo | **NOT PRESENT** (no mobile package, no Expo project under `c:\laragon\www`)                                                               |
| CORS config file (`config/cors.php`)        | **NOT PRESENT**                                                                                                                           |
| HTTPS enforcement in application code       | **NOT IMPLEMENTED** (documented as ops task in `DEPLOYMENT.md` only)                                                                      |
| Strict API rate limiting (global)           | **NOT IMPLEMENTED** (auth limiters exist; API routes are not throttled)                                                                   |
| Role middleware on page routes              | **IMPLEMENTED** (`RoleMiddleware` + `auth`)                                                                                               |
| Policies                                    | **Partially used** via FormRequest `can()`; many sensitive routes rely only on role middleware                                            |
| Highest risks                               | Public stall data route, CSRF exception mismatch, notification IDOR, password double-hashing, sensitive logging, missing security headers |

**Overall posture:** Suitable for a campus/local Inertia web app with role-separated UI, but **not production-ready** without remediating Critical/High items below—especially transport security, CSRF exemptions, authorization gaps on shared endpoints, and credential handling bugs.

---

## 2. Complete Security Architecture (Current State)

```
┌──────────────────────────────────────────────────────────────────────────┐
│ TRUST BOUNDARY 0 — Client Device                                         │
│  React (Inertia) Web UI  ·  Browser cookies  ·  Optional PWA manifest     │
│  React Native / Expo     → NOT IN THIS REPOSITORY                         │
└───────────────────────────────┬──────────────────────────────────────────┘
                                │ HTTP(S)  (TLS terminates at web server —
                                │           NOT enforced in Laravel code)
                                ▼
┌──────────────────────────────────────────────────────────────────────────┐
│ TRUST BOUNDARY 1 — Web Server / Reverse Proxy (Nginx/Apache per DEPLOY)  │
│  Expected production: TLS 1.2+ · HSTS (ops) · PHP-FPM                    │
│  Local: APP_URL=http://localhost:8000 (.env.example)                     │
└───────────────────────────────┬──────────────────────────────────────────┘
                                ▼
┌──────────────────────────────────────────────────────────────────────────┐
│ TRUST BOUNDARY 2 — Laravel Application                                   │
│  bootstrap/app.php                                                       │
│   ├─ web middleware: session, CSRF*, EncryptCookies, Inertia, Role alias │
│   ├─ api group: appends full `web` stack (session/CSRF oriented)         │
│   └─ CSRF exceptions (CRITICAL — includes mutating stall APIs)           │
│                                                                          │
│  Authentication: Fortify → session guard `web` → users table             │
│  Authorization: RoleMiddleware + FormRequest authorize + Policies (part) │
│  Controllers → Services/Actions → Eloquent → MySQL                       │
└───────────────────────────────┬──────────────────────────────────────────┘
                                ▼
┌──────────────────────────────────────────────────────────────────────────┐
│ TRUST BOUNDARY 3 — Data Stores                                           │
│  MySQL (app data, sessions if SESSION_DRIVER=database)                   │
│  storage/app/public (LOI files, QR codes) — web-accessible via /storage  │
│  Cache/queue (file/database/redis per env)                               │
└──────────────────────────────────────────────────────────────────────────┘
```

**Tokens in this architecture:** Session cookie (`*_session`) + CSRF/`XSRF-TOKEN` cookie.  
**No Bearer/JWT/Sanctum personal access tokens** are issued or validated.

---

## 3. Phase 1 — Frontend-to-Backend Security Architecture Map

### 3.1 Data Flow (actual)

```
User
 → React page (Inertia Form / axios)
 → HTTP request to same origin (APP_URL)
 → Laravel middleware (web / api+web)
 → auth (session) + optional role:*
 → Controller / FormRequest validation
 → Service / Action / Eloquent
 → MySQL
 → Inertia props or JSON response
 → React render
```

### 3.2 Data in Transit

| Topic                      | Current implementation                         | Evidence                                                              | Gap                                                      |
| -------------------------- | ---------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------- |
| HTTPS in app               | Not forced                                     | No `URL::forceScheme('https')`, no TrustProxies/HSTS middleware found | TLS left to reverse proxy                                |
| Local development          | HTTP                                           | `.env.example`: `APP_URL=http://localhost:8000`                       | Expected for local                                       |
| Production guidance        | Ops checklist only                             | `DEPLOYMENT.md` § SSL & Security / Nginx `listen 443 ssl`             | App does not set `SESSION_SECURE_COOKIE=true` by default |
| Session cookie Secure flag | Env-driven, default null/false behavior        | `config/session.php` `'secure' => env('SESSION_SECURE_COOKIE')`       | Must be true in production HTTPS                         |
| APP_DEBUG                  | Defaults false in config; example enables true | `.env.example` `APP_DEBUG=true`                                       | Risk if deployed with example values                     |

**Missing security:** Application-level HTTPS redirect, HSTS, security headers (CSP, X-Frame-Options, etc.) — **NOT IMPLEMENTED** in code.

### 3.3 CORS Configuration

**`config/cors.php` — NOT PRESENT** in this project.

Laravel’s default HandleCors middleware may still run from framework defaults, but **this repo has no published/custom CORS policy**.

Observed frontend behavior (same-origin Inertia + axios credentials):

```1:25:resources/js/lib/axios.ts
import axios from 'axios';

axios.defaults.withCredentials = true;
axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
// ...
axios.interceptors.request.use((config) => {
    const token = getCsrfTokenFromCookie();
    if (token) {
        config.headers['X-XSRF-TOKEN'] = token;
    }
    return config;
});
```

**Assessment:** For a same-origin Inertia app, missing custom CORS is acceptable.  
If a future React Native client calls APIs cross-origin, **CORS + token auth must be designed deliberately** — currently neither exists.

**Secure today for same-origin web?** Largely yes by architecture (no open `Access-Control-Allow-Origin: *` published in-repo).  
**Secure for multi-origin mobile API?** Not applicable / not ready — mobile API auth **NOT IMPLEMENTED**.

### 3.4 Input Validation

#### Where validation occurs

| Layer                                 | Status                              | Evidence                                                         |
| ------------------------------------- | ----------------------------------- | ---------------------------------------------------------------- |
| Backend Form Requests                 | **Yes (partial coverage)**          | 15 classes under `app/Http/Requests/`                            |
| Backend inline `$request->validate()` | **Yes (some controllers)**          | e.g. `NotificationController`                                    |
| Fortify registration/password         | **Yes**                             | `CreateNewUser`, `PasswordValidationRules`                       |
| React (client)                        | **HTML `required` / light UX only** | Login uses native `required`; **no zod / yup / react-hook-form** |
| React Native                          | **N/A**                             | Mobile app not in repo                                           |

**Conclusion:** Validation is **primarily backend**. Frontend validation is **not a security control**.

#### SQL Injection

Eloquent parameterized queries are the norm. `DB::raw()` appears for aggregates (e.g. `TIMESTAMPDIFF`, `amount_due - amount_paid`) with **static SQL fragments**, not concatenated user input — lower risk if kept static.

#### XSS

- Inertia/React text interpolation escapes by default.
- **Risky pattern found:** `dangerouslySetInnerHTML` for pagination labels in `resources/js/pages/ActivityLogs/Index.tsx` (Laravel pagination HTML). Generally trusted server HTML, but still an XSS sink if labels were ever attacker-controlled.
- QR SVG / LOI files served from public disk — content-type and auth on download paths should be reviewed (LOI uses `asset('storage/...')`).

#### Malformed requests

FormRequest rules reject invalid shapes on covered endpoints. Some authorize methods return `true` unconditionally (see Phase 4).

#### Example — strong stall update validation

```15:67:app/Http/Requests/Stall/UpdateStallRequest.php
public function authorize(): bool
{
    return $this->user()->can('update', $this->stall);
}

public function rules(): array
{
    return [
        'stall_number' => [/* regex + unique */],
        'status' => ['required', Rule::in([...])],
        'rental_rate' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:999999.99'],
        // ...
    ];
}
```

#### Example — weak authorization on rental application store

```16:22:app/Http/Requests/StoreRentalApplicationRequest.php
public function authorize(): bool
{
    return true; // relies only on route middleware role:vendor
}
```

#### File upload validation (good pattern)

```23:27:app/Http/Requests/VendorRequest/StoreLoiUploadImageRequest.php
return [
    'file' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120', // Max 5MB
];
```

Files are stored on the **public** disk (`Storage::disk('public')` in LOI flow) — readable if URL is known after `storage:link`.

### 3.5 Architecture Diagram — Trust Boundaries, Validation, Tokens, CORS, HTTPS

```
                    ┌─────────────────────────┐
                    │   React Web (Inertia)   │
                    │  validation: UX only    │
                    └───────────┬─────────────┘
                                │ Cookie session + XSRF
                                │ (same-origin; CORS N/A)
          HTTPS terminates ─────┤ (web server; not in app)
          TRUST BOUNDARY        ▼
                    ┌─────────────────────────┐
                    │   Laravel HTTP Kernel   │
                    │  CSRF* · Session · Auth │
                    └───────────┬─────────────┘
           React Native ─ ✗ ───┘  (not in repo)
                                │
                    ┌───────────▼─────────────┐
                    │ Authentication Layer    │
                    │ Fortify · guard:web     │
                    │ RoleMiddleware          │
                    │ FormRequest / Policies  │
                    └───────────┬─────────────┘
                                │ validated data
                    ┌───────────▼─────────────┐
                    │ Controllers → Services  │
                    └───────────┬─────────────┘
                                ▼
                           MySQL / Storage
```

\* CSRF exceptions in `bootstrap/app.php` weaken this boundary for listed API paths.

---

## 4. Phase 2 — Authentication & Authorization Deep Dive

### 4.0 Technology determination (evidence-based)

| Candidate              | Present? | Evidence                                                                          |
| ---------------------- | -------- | --------------------------------------------------------------------------------- |
| Laravel Fortify        | **YES**  | `composer.json` `laravel/fortify`, `config/fortify.php`, `FortifyServiceProvider` |
| Session authentication | **YES**  | `config/auth.php` guard `web` driver `session`                                    |
| Laravel Sanctum        | **NO**   | Not in `composer.json` / lock                                                     |
| Passport / OAuth       | **NO**   | Not present                                                                       |
| JWT                    | **NO**   | Not present                                                                       |
| Custom token API       | **NO**   | No token issuance layer found                                                     |

**Determined stack:** **Laravel Fortify + Session Cookies (+ optional Fortify 2FA)**.

### 4.1 Login Flow

1. `GET /login` → Fortify `loginView` → Inertia `auth/login` (`FortifyServiceProvider`).
2. `POST /login` → Fortify `AuthenticatedSessionController@store`.
3. Rate limiter `login`: **5/minute** per username|IP.
4. On success → custom `App\Http\Responses\LoginResponse` redirects by role.
5. Activity logged via `ActivityLogger::login`.

```26:36:app/Http/Responses/LoginResponse.php
$redirectTo = match ($role) {
    'head' => route('head.dashboard'),
    'vendor' => route('vendor.dashboard'),
    'market_supervisor' => route('market-supervisor.dashboard'),
    'revenue_clerk_collector' => route('rcc.dashboard'),
    default => route('dashboard'),
};
return redirect($redirectTo);
```

### 4.2 Registration Flow

1. `GET/POST /register` (Fortify feature enabled).
2. `CreateNewUser` validates username/email/profile/password.
3. Creates `User` with **forced** `UserRole::VENDOR` (cannot self-register as staff/head).
4. Creates `Vendor` + QR assets under `storage/app/public/qrcodes/`.

**Weakness:** Logs full registration input (includes password plaintext) — see Phase 4.

### 4.3 Password Hashing

- User model cast: `'password' => 'hashed'` (`app/Models/User.php`).
- `BCRYPT_ROUNDS=12` in `.env.example`.
- Production password policy (when `app()->isProduction()`):

```49:58:app/Providers/AppServiceProvider.php
Password::defaults(
    fn (): ?Password => app()->isProduction()
        ? Password::min(12)->mixedCase()->letters()->numbers()->symbols()->uncompromised()
        : null
);
```

**Critical bug:** Several code paths **pre-hash** then pass through the `hashed` cast → **double bcrypt**:

- `CreateUserController`: `bcrypt($validated['password'])`
- `UpdateUserController`: `bcrypt(...)`
- `VendorService` / `WalkInController`: `Hash::make(...)`

Fortify `CreateNewUser` correctly passes plaintext (cast hashes once).

### 4.4 Session Management

| Setting                 | Value (defaults / example)                            |
| ----------------------- | ----------------------------------------------------- |
| Driver                  | `database` config default; `.env.example` uses `file` |
| Lifetime                | 120 minutes                                           |
| Encrypt session payload | `false`                                               |
| HTTP-only cookie        | `true`                                                |
| SameSite                | `lax`                                                 |
| Secure cookie           | env only (unset in example)                           |

Frontend `SessionTimeoutWarning` is a **client-side countdown only**; “Extend Session” calls `/vendor/rental-application/debug` which is **not a defined route** in `routes/web.php` (dead/broken refresh).

### 4.5–4.7 Token Generation / Storage / Expiration

| Item                                       | Status                                                                                                      |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| API access tokens                          | **NOT IMPLEMENTED**                                                                                         |
| Token storage (localStorage / SecureStore) | **N/A**                                                                                                     |
| Token expiration policy                    | **N/A** (session lifetime applies)                                                                          |
| Password reset tokens                      | Fortify + `password_reset_tokens` table; expire **60** minutes; throttle **60** seconds (`config/auth.php`) |

### 4.8 Logout Flow

Fortify logout (`POST /logout`) — covered by feature test `users can logout` → guest + redirect home.

### 4.9–4.12 Route Protection, Middleware, RBAC, Permissions

**Role middleware:**

```18:30:app/Http/Middleware/RoleMiddleware.php
if (! Auth::check()) {
    return redirect()->route('login');
}
if ($role !== null && (! $user->role || $user->role->value !== $role)) {
    abort(403, 'Unauthorized: You do not have the required role.');
}
```

**Route groups** (`routes/web.php`): `auth` + `role:head|market_supervisor|vendor|revenue_clerk_collector`.

**Policies exist:** `VendorPolicy`, `RentalApplicationPolicy`, `StallPolicy`.  
**Controllers never call `$this->authorize()`** (grep: no matches). Authorization is via FormRequest or route role only.

**`AuthServiceProvider` is NOT registered** in `bootstrap/providers.php` (only `AppServiceProvider`, `FortifyServiceProvider`, `ActivityLogServiceProvider`). Therefore:

- `Gate::before` / `Gate::define('manage-users'|...)` in `AuthServiceProvider` are **dead code / NOT ACTIVE**.
- Policy auto-discovery may still map `Stall` → `StallPolicy` by convention; FormRequests that call `$this->user()->can(...)` depend on that.

**Policy/Gate enum comparison bugs (if/when gates run):** many checks use `$user->role === 'head'` (strict) against a `UserRole` enum — **always false**. Prefer `$user->role === UserRole::HEAD` or `->value`.

### 4.13 Mobile Authentication

**NOT IMPLEMENTED** in this repository. No Expo/React Native project found under `c:\laragon\www`. Capstone claims of a mobile app are **outside this codebase** and cannot be audited here.

### 4.14 Web Authentication

Inertia + Fortify session cookies + CSRF meta tag in `resources/views/app.blade.php`.

### 4.15 Authentication Guards

Only `web` (session) in `config/auth.php`. No `sanctum` / `api` guard.

### 4.16 Cookies

- Session cookie (HTTP-only, SameSite=lax).
- Encrypted cookies except `appearance`, `sidebar_state` (`bootstrap/app.php`).
- CSRF/`XSRF-TOKEN` for axios.

### 4.17 CSRF Protection

Laravel CSRF enabled for web stack. Axios sends `X-XSRF-TOKEN`.

**Critical configuration** in `bootstrap/app.php`:

```24:32:bootstrap/app.php
$middleware->validateCsrfTokens(except: [
    'api/stalls/occupied',
    'api/stalls/by-svg-cell/*',
    'api/stalls/*/availability',
    'api/stalls',
    'api/stalls/*',
    'api/stalls/bulk-update',
    'api/vendor/establishments',
]);
```

This **excludes mutating stall endpoints** from CSRF.  
`app/Http/Middleware/VerifyCsrfToken.php` documents a safer subset and logs tokens, but **custom class is not wired** as the CSRF middleware replacement in `bootstrap/app.php` — the bootstrap `except` list is authoritative.

Also: API group **appends `web`**, so CSRF applies to `/api/*` unless excepted — which mutators currently are.

### 4.18 Authentication Security Diagram

```
Login Request (username/password)
        │
        ▼
Fortify middleware (web) + throttle:login
        │
        ▼
Session Guard (web) authenticates User
        │
        ▼
LoginResponse → role dashboard
        │
        ▼
Authenticated Request
  Cookie session → auth middleware → role:* → Controller
```

### 4.19 Identified authentication weaknesses

1. Double password hashing on staff/walk-in creation paths.
2. Registration logs plaintext password.
3. CSRF exemptions on stall write APIs.
4. Public unauthenticated `GET api/stalls/occupied` (web middleware only).
5. Shared notification endpoints under `auth` only (any role).
6. Activity logs under `auth` only (not Head-only).
7. Non-production password defaults are weak (`Password::defaults` → `null`).
8. 2FA enabled in Fortify features, but email verification disabled.
9. `AuthServiceProvider` gates inactive.
10. No mobile token auth design.

---

## 5. Phase 3 — Strict API Rate Limiting

### 5.1 Current implementation

**Defined limiters** (`FortifyServiceProvider`):

| Limiter        | Limit         | Key                |
| -------------- | ------------- | ------------------ |
| `login`        | 5 / minute    | username\|IP       |
| `two-factor`   | 5 / minute    | session `login.id` |
| `registration` | 3 / 5 minutes | IP                 |

**Route throttle found:**

- `settings/password` update: `throttle:6,1` (`routes/settings.php`).

**Missing:**

- No `RateLimiter::for('api', ...)` in app providers.
- No `$middleware->throttleApi()` in `bootstrap/app.php`.
- No throttle on `/api/stalls*` or notification spam endpoints.
- Password reset uses Fortify defaults / broker throttle (60s between reset emails) — not a request-rate hard limit beyond that.

### 5.2 Actual limiter code

```85:101:app/Providers/FortifyServiceProvider.php
RateLimiter::for('two-factor', function (Request $request) {
    return Limit::perMinute(5)->by($request->session()->get('login.id'));
});
RateLimiter::for('login', function (Request $request) {
    $throttleKey = Str::transliterate(Str::lower($request->input(Fortify::username())).'|'.$request->ip());
    return Limit::perMinute(5)->by($throttleKey);
});
RateLimiter::for('registration', function (Request $request) {
    return Limit::perMinutes(5, 3)->by($request->ip())->response(function () {
        return response('Too many registration attempts. Please try again in 5 minutes.', 429);
    });
});
```

### 5.3 Production-ready recommendations

| Endpoint class                   | Recommended                                                              | Why                 |
| -------------------------------- | ------------------------------------------------------------------------ | ------------------- |
| Login                            | Keep **5/min** per username+IP; add progressive lockout after N failures | Brute force         |
| Registration                     | **3/hour/IP** (stricter than current 3/5min if abused)                   | Account spam        |
| Password reset                   | **5/hour/email + 10/hour/IP**                                            | Email bombing       |
| 2FA challenge                    | Keep **5/min**; add absolute attempt cap                                 | OTP brute force     |
| Authenticated JSON APIs          | **60–120/min/user** via `throttle:api`                                   | Abuse / scraping    |
| Public read APIs (if any remain) | **30/min/IP**                                                            | Enumeration         |
| Notification send/test           | **Disable in production** or **5/min + role gate**                       | Spam / abuse        |
| File upload (LOI/import)         | **10/hour/user**                                                         | Resource exhaustion |

---

## 6. Phase 4 — Vulnerability & Gap Analysis (OWASP-aligned)

### CRITICAL

#### C1. CSRF exemptions on mutating stall APIs

- **Severity:** Critical
- **Files:** `bootstrap/app.php`
- **Evidence:** `validateCsrfTokens(except: ['api/stalls', 'api/stalls/*', 'api/stalls/bulk-update', ...])`
- **Risk:** Cross-site request forgery against authenticated market supervisors (session cookie + SameSite=lax still allows some cross-site top-level POST scenarios; SPA CSRF best practice is **not** to blanket-exclude writes).
- **Fix:** Remove mutating paths from CSRF exceptions; ensure axios always sends XSRF; keep exceptions only for true CSRF-exempt webhook cases.
- **Priority:** P0 · **Effort:** S

#### C2. Double password hashing

- **Severity:** Critical (auth breakage / inconsistent credential store)
- **Files:** `CreateUserController.php`, `UpdateUserController.php`, `VendorService.php`, `WalkInController.php` vs `User` `hashed` cast
- **Risk:** Users created via these paths may be unable to log in with the intended password; operators may weaken controls while “fixing” login.
- **Fix:** Pass plaintext into `User::create`/`update` and rely on cast **or** remove cast and hash once consistently.
- **Priority:** P0 · **Effort:** S

#### C3. Sensitive credential logging

- **Severity:** Critical
- **Files:** `CreateNewUser.php` (`Log::info('REGISTER ATTEMPT RECEIVED', ['input' => $input])`); CSRF middleware logs session/CSRF tokens
- **Risk:** Password/token leakage via `storage/logs/laravel.log`
- **Fix:** Never log passwords/tokens; redact request bodies.
- **Priority:** P0 · **Effort:** S

### HIGH

#### H1. Unauthenticated stall occupancy API

- **Severity:** High
- **Files:** `routes/web.php` line registering `api/stalls/occupied` **without** `auth`; live middleware is only `web`
- **Risk:** Information disclosure of occupied stall map data to anonymous users; conflicts with intended `routes/api.php` auth+role group.
- **Fix:** Delete public web route; keep only authenticated API route; add throttle.
- **Priority:** P0 · **Effort:** S

#### H2. Notification IDOR (mark as read)

- **Severity:** High
- **Files:** `NotificationService::markAsRead`, `NotificationController@markAsRead`
- **Evidence:** `DatabaseNotification::find($notificationId)` with **no** `notifiable_id` ownership check
- **Risk:** Any authenticated user can mark another user’s notification read by UUID.
- **Fix:** `$user->notifications()->where('id', $id)->firstOrFail()`.
- **Priority:** P0 · **Effort:** S

#### H3. Broken access control on notification admin-style endpoints

- **Severity:** High
- **Files:** `routes/web.php` notifications group (`auth` only); `createTest`, `sendVendorNotification`
- **Risk:** Any logged-in role can create test notifications / notify arbitrary vendors.
- **Fix:** Restrict to `role:market_supervisor|head`; remove test endpoint outside `local`.
- **Priority:** P0 · **Effort:** S

#### H4. Activity log routes under generic `auth`

- **Severity:** High
- **Files:** `routes/web.php` `activity-logs` group; controller allows all authenticated roles to view; export for Head/Supervisor; clear for Head
- **Risk:** Vendors/RCC may access activity UI and user filter lists broader than needed.
- **Fix:** Role-gate routes; tighten `getFilterOptions` user listing.
- **Priority:** P1 · **Effort:** M

#### H5. Public LOI / QR files on public disk

- **Severity:** High (sensitive PII/documents)
- **Files:** LOI upload uses `Storage::disk('public')`; QR under `storage/app/public/qrcodes`
- **Risk:** Guessable/linked URLs expose vendor documents without authz.
- **Fix:** Private disk + authenticated download controllers; signed URLs.
- **Priority:** P1 · **Effort:** M

#### H6. `.env.example` contains Mailtrap credentials

- **Severity:** High (secret hygiene)
- **File:** `.env.example` `MAIL_USERNAME` / `MAIL_PASSWORD` populated
- **Fix:** Use empty placeholders only; rotate exposed credentials.
- **Priority:** P1 · **Effort:** S

### MEDIUM

#### M1. AuthServiceProvider not registered / gates inactive

- **Files:** `bootstrap/providers.php`, `app/Providers/AuthServiceProvider.php`
- **Fix:** Register provider; fix enum comparisons; use policies consistently in controllers.

#### M2. `RecordRentalPaymentRequest::authorize()` returns true

- Relies solely on route `role:revenue_clerk_collector` — acceptable if route always applied; still weaker defense-in-depth.

#### M3. `UpdateUserRequest` allows elevating role to `head`

- Head-only authorize mitigates; still dangerous if Head account compromised — consider forbidding self-elevation / requiring re-auth.

#### M4. No security headers / HTTPS force in app

- Documented in deployment only.

#### M5. No global API throttling

- See Phase 3.

#### M6. Verbose debug logging in production paths

- Stall policy, rental application, CSRF, Fortify provider registration logs.

#### M7. SessionTimeoutWarning dead endpoint

- Calls nonexistent debug URL; false sense of session control.

#### M8. Weak non-production password policy

- `Password::defaults` returns `null` outside production.

### LOW

#### L1. `dangerouslySetInnerHTML` pagination labels

#### L2. PWA manifest present — ensure no sensitive caching of authenticated pages

#### L3. Seeders use `password123` — fine for local; never run on production

#### L4. CORS config unpublished — OK for same-origin; document for future mobile

### Controls that follow good practice (positive findings)

| Control                                         | Why it is good                                          |
| ----------------------------------------------- | ------------------------------------------------------- |
| Fortify login throttling + tests                | `AuthenticationTest` asserts 429                        |
| Role middleware on major UI areas               | Clear RBAC boundary per prefix                          |
| Vendor billing scoped by `vendor_id`            | `BillingController::showBill` uses `whereHas` ownership |
| Delete rental application ownership check       | `whereHas('vendor', user_id)`                           |
| LOI mime/size limits                            | 5MB pdf/jpg/png                                         |
| Stall FormRequest + policy `can('update')`      | Solid pattern when used                                 |
| Password cast + production Password::defaults   | Strong when not double-hashed                           |
| 2FA feature enabled in Fortify                  | Defense in depth if users enroll                        |
| `DB::prohibitDestructiveCommands` in production | Anti foot-gun                                           |
| Axios CSRF + credentials same-origin            | Correct for session SPA                                 |

---

## 7. Security Audit Table

| Security Control          | Current Implementation           | Evidence                                                 | Status          | Risk Level             | Recommended Action                                | Priority |
| ------------------------- | -------------------------------- | -------------------------------------------------------- | --------------- | ---------------------- | ------------------------------------------------- | -------- |
| Authentication technology | Fortify + session                | `composer.json`, `config/auth.php`, `config/fortify.php` | Implemented     | Low                    | Keep; document clearly                            | —        |
| API token auth            | None                             | No Sanctum/Passport                                      | Missing         | Medium (future mobile) | Add Sanctum if mobile ships                       | P2       |
| HTTPS / TLS               | Ops docs only                    | `DEPLOYMENT.md`; no app force HTTPS                      | Partial         | High                   | Terminate TLS; `SESSION_SECURE_COOKIE=true`; HSTS | P0       |
| CORS                      | No `config/cors.php`             | File absent                                              | N/A same-origin | Low                    | Publish explicit CORS when needed                 | P2       |
| CSRF                      | Enabled with broad exceptions    | `bootstrap/app.php`                                      | Misconfigured   | Critical               | Remove write exemptions                           | P0       |
| Login rate limit          | 5/min                            | `FortifyServiceProvider`                                 | Implemented     | Low                    | Keep; add lockout telemetry                       | P2       |
| API rate limit            | None                             | No throttleApi                                           | Missing         | High                   | Add `api` limiter 60–120/min                      | P1       |
| RBAC routes               | `role:*` middleware              | `routes/web.php`                                         | Implemented     | Low                    | Extend to shared routes                           | P1       |
| Policies                  | Present; inconsistently used     | `app/Policies/*`                                         | Partial         | Medium                 | Authorize in controllers                          | P1       |
| Gates                     | AuthServiceProvider inactive     | Not in `providers.php`                                   | Missing/Broken  | Medium                 | Register + fix enums                              | P1       |
| Password hashing          | Cast + accidental double hash    | User model + Controllers                                 | Defective       | Critical               | Single-hash path only                             | P0       |
| Password policy (prod)    | Strong defaults                  | `AppServiceProvider`                                     | Implemented     | Low                    | Also enforce in staging                           | P2       |
| Input validation          | FormRequests partial             | `app/Http/Requests`                                      | Partial         | Medium                 | Cover all write endpoints                         | P1       |
| File upload               | MIME/size validated; public disk | LOI request + public disk                                | Partial         | High                   | Private storage + auth download                   | P1       |
| Session security          | 120m, HttpOnly, SameSite=lax     | `config/session.php`                                     | Partial         | Medium                 | Secure flag, encrypt optional                     | P1       |
| Sensitive logging         | Passwords/tokens logged          | `CreateNewUser`, CSRF middleware                         | Defective       | Critical               | Redact / remove                                   | P0       |
| IDOR notifications        | markAsRead global find           | `NotificationService`                                    | Vulnerable      | High                   | Scope to user                                     | P0       |
| Mobile auth               | Not in repo                      | No Expo/RN project                                       | Missing         | Info                   | Out of scope until code available                 | —        |
| Security headers          | None in app                      | Grep empty                                               | Missing         | Medium                 | CSP, XFO, Referrer-Policy                         | P1       |
| Mass assignment           | `$fillable` used                 | User/Vendor models                                       | OK with care    | Medium                 | Never expose `role` on public forms               | P1       |

---

## 8–12. Diagrams (Canonical)

### 8. Architecture Diagram

See §2 and §3.5.

### 9. Authentication Flow Diagram

See §4.18.

### 10. API Request Lifecycle Diagram

```
Client (Inertia/axios)
  → APP_URL /api/...
  → api middleware group (+ appended web: session, cookies, CSRF*)
  → auth (session user)
  → role:market_supervisor|vendor (when defined in routes/api.php)
  → FormRequest authorize + validate
  → Controller → StallService / etc.
  → JSON (StallResource) or error
```

**Exception:** `GET /api/stalls/occupied` currently matches **web-only** public route.

### 11. Trust Boundary Diagram

See §2 (Boundaries 0–3).

### 12. Data Flow Diagram

```
[Browser React]
   │  credentials: session cookie, XSRF
   ▼
[Laravel Web/API]
   │  validate → authorize → mutate/query
   ▼
[MySQL users/vendors/stalls/bills/payments/notifications]
   │
   ├─► [storage/app/public] LOI + QR (world-readable via /storage)
   └─► [logs] may contain sensitive debug data (must fix)
```

---

## 13. Prioritized Security Improvements

### Critical

1. Remove CSRF exceptions for stall **POST/PUT/DELETE** paths.
2. Fix double password hashing everywhere.
3. Stop logging passwords and CSRF/session tokens.
4. Fix notification `markAsRead` ownership (IDOR).
5. Lock down `notifications/test` and `send-vendor-notification` by role / environment.
6. Remove public unauthenticated `api/stalls/occupied` web route.

### High

7. Enforce HTTPS + secure cookies + HSTS in production.
8. Move LOI/QR to private disk with authorized downloads.
9. Add global API rate limiting.
10. Role-protect activity log routes.
11. Scrub secrets from `.env.example`; rotate Mailtrap creds.
12. Register/fix `AuthServiceProvider` and enum-safe gates/policies.

### Medium

13. Add security headers middleware.
14. Expand FormRequest authorize beyond `return true`.
15. Reduce production debug logging.
16. Fix or remove `SessionTimeoutWarning` debug fetch.
17. Apply strong password rules in non-local environments.
18. Align `routes/api.php` and `routes/web.php` so no duplicate public APIs.

### Low

19. Replace `dangerouslySetInnerHTML` pagination with text labels.
20. Document mobile security requirements before building RN client (Sanctum + refresh tokens + certificate pinning considerations).
21. Publish explicit CORS allowlist only when cross-origin clients exist.

---

## Appendix A — Key Files Inventory

| Area                   | Paths                                                                                                       |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| Bootstrap / middleware | `bootstrap/app.php`, `app/Http/Middleware/*`                                                                |
| Auth config            | `config/auth.php`, `config/fortify.php`, `config/session.php`                                               |
| Fortify                | `app/Providers/FortifyServiceProvider.php`, `app/Actions/Fortify/*`, `app/Http/Responses/LoginResponse.php` |
| Routes                 | `routes/web.php`, `routes/api.php`, `routes/settings.php`                                                   |
| Policies / gates       | `app/Policies/*`, `app/Providers/AuthServiceProvider.php` (unregistered)                                    |
| Validation             | `app/Http/Requests/**`                                                                                      |
| Frontend auth          | `resources/js/pages/auth/*`, `resources/js/lib/axios.ts`, `resources/views/app.blade.php`                   |
| Deployment TLS notes   | `DEPLOYMENT.md`                                                                                             |
| Env template           | `.env.example`                                                                                              |

## Appendix B — Explicitly NOT Implemented

- `config/cors.php`
- Laravel Sanctum / Passport / JWT
- React Native / Expo application (this workspace)
- Application-enforced HTTPS redirect / HSTS / CSP
- Global API `throttleApi`
- OTP outside Fortify 2FA
- WAF / bot protection
- Formal threat model document prior to this SID

---

_End of Security Implementation Document. All conclusions above are derived from inspection of the MEEDO-Market-System codebase as of the analysis date._
