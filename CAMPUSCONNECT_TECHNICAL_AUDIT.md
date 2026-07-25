# CampusConnect Technical Audit (updated implementation)

## 1. Project overview
CampusConnect is a two-page college-event discovery and registration lab project plus a small login-route demo. Students browse the same three events that appear in the registration form, complete a browser-enhanced form, send structured JSON to Express, receive a server-generated registration ID, and download a Canvas PNG pass. College teams are currently an informational audience only.

HTML5, custom CSS, JavaScript, Node.js/CommonJS, Express 4.18.3, Google Fonts and browser APIs are used. Tailwind was deliberately removed because no Tailwind utilities were used; retaining it would add an unused dependency. There is no database, session, JWT, ORM, mailer or deployment pipeline. `events.js` is a small UMD-style shared source: browser pages read `window.CAMPUSCONNECT_EVENTS`; `server.js` requires the same array for validation.

Architecture: Express serves static files and JSON endpoints. `index.html` has homepage markup/CSS/inline interactions; `register.html` imports `events.js` then `app.js`; `login.html` has a focused Fetch demo. The browser owns drafts, image preview, city lookup, notifications, audio and pass rendering. Express validates input and returns IDs but does not retain data.

## 2. Structure
```
assets/.gitkeep                 empty future-assets/screenshots placeholder
app.js                           registration UI, APIs, Fetch, Canvas
events.js                        three shared event objects (browser + server)
index.html                       responsive homepage and inline homepage script
login.html                       hardcoded-login Fetch demonstration
register.html                    registration markup and custom CSS
server.js                        Express middleware/routes/validation/ID counter
package.json / package-lock.json Express dependency and startup metadata
README.md                        setup and project documentation
CAMPUSCONNECT_TECHNICAL_AUDIT.md this updated audit
```
`.git`, `.agents` and `node_modules` are metadata/generated dependency content, not authored application features. `assets` is not yet used by runtime pages because images/video/audio are remote. `express.static(__dirname, {dotfiles:'deny'})` denies dotfiles but still exposes broad non-dot project files; a future public directory is better.

## 3. Homepage (`index.html`)
Navigation is fixed Flexbox with brand, fragment links, Register CTA and responsive mobile overlay. `openMob`/`closeMob` add/remove `open`, manage `aria-hidden` and `aria-expanded`; Escape closes it. Scroll adds `scrolled` after 60px. CSS hides desktop links and displays hamburger at 820px. Focus indicators exist; a future dialog focus trap would be stronger.

Hero uses semantic section/h1/anchors, grid/radial backgrounds, `clamp` typography, CTA effects and CSS-only drift/pulse/fade/glitch/bounce animations. Ticker duplicates category spans for continuous CSS marquee. Gallery is animated remote-image Flexbox; hover pauses it and image error handlers fall back to colored gradients/one alternate image. About, features, highlights, event cards, video and college/student panels use semantic articles, custom Grid/Flex classes and IntersectionObserver reveal. Feature-card mousemove writes CSS `--mx/--my` for radial hover light.

The events section now has `#eventsGrid`. It is populated from `CAMPUSCONNECT_EVENTS`, producing the same name/category/date/venue/description/image/link objects used by form and server. The original static card markup is retained as no-JS fallback, but normal JavaScript rendering replaces it with the shared data. Event Grid is 3 columns, 2 at 1024px, one at 640px. The project video remains a labelled CampusConnect demo placeholder area rather than claiming the unrelated sample video is an actual walkthrough; `preload=none` remains. Homepage uses no Fetch/storage/Canvas.

## 4. Registration page and form
The registration page keeps its dark cyan/lime custom UI, custom cursor, animation, responsive card/sidebar layout, mobile menu, draft note, local image preview, success panel and pass download. It no longer loads/configures Tailwind. At 900px form/sidebar stack, at 768px desktop nav hides, at 560px paired fields stack, and its event Grid uses auto-fit.

Fields are name, email, phone, college ID, department, college, one event radio/hidden value, at least one interest, optional city and required image ID. `renderEventOptions()` builds the radio choices from shared `events.js`; current choices are Blossoms Annual Cultural Fest, HackSphere 2026 and RVCA Annual Sports Fest. `validateForm` requires all fields, regex email, ten-digit phone, event, interest and client-side image selection; wrappers receive `has-error` and first error scrolls into view. `isValidEmail` returns the regex result.

`saveDraft` and `restoreDraft` store text/event/interests/city under `cc_registration_draft`; uploaded files cannot be persisted in Web Storage. `detectCity` requests Geolocation with 10s timeout, reverse-geocodes coordinates through Nominatim and stores a city/town/state district or rounded coordinates. `handleIdUpload` checks image MIME, uses FileReader data URL, previews it, and retains that data URL only in memory for Canvas. Interest chips now also listen to checkbox `change`, improving keyboard state/save behaviour.

## 5. Express backend
Middleware sets simple CORS (`*`, Content-Type, GET/POST/OPTIONS; OPTIONS 204), `express.json`, then static serving with denied dotfiles. It is intentionally lightweight; it has no Helmet/rate limiter/logger/database/error middleware.

`POST /register` reads name, email, phone, collegeIdNo, department, college, event, interests and city. It returns JSON 400 for missing required fields, non-text properties, invalid email, invalid ten-digit phone, unavailable event, or missing/non-string interest. Available event names are derived from `events.js`. Valid requests receive **201** JSON `{success:true, registrationId:'CC2026-1001', message:'Registration Successful', city:...}`. The in-memory sequential counter starts at 1001 and resets on restart; no registration is saved. `POST /login` remains strict literal `admin`/`1234` success 200 versus failure 401. `GET /` sends homepage.

## 6. Fetch API
`detectCity` sends GET to Nominatim reverse endpoint with coordinates, parses JSON and catches network/geocode failure. `submitRegistration` POSTs JSON including name, email, phone, collegeIdNo, department, college, event, interests array and city; `readJsonResponse` detects empty/non-JSON responses; non-2xx/false success throws; success passes `registrationId` to Canvas. `login.html` POSTs `{username,password}` to `/login`, parses JSON and displays success/failure message. No upload Fetch exists: ID image remains client-side.

## 7. Browser APIs
LocalStorage holds draft JSON; Geolocation supplies coordinates; Fetch calls geocoder/server; FileReader turns selected ID into data URL; Notification optionally announces success; Canvas 2D creates pass; IntersectionObserver reveals sections; requestAnimationFrame animates cursor ring; native video/audio handle media. These APIs are retained from the original project. Location is sent to a third party only after browser permission; storage/File data are browser-local.

## 8. JavaScript functions/events
`events.js` exports shared data. Homepage has `openMob`, `closeMob`, scroll/key listener, observer callback and feature mousemove callback. `app.js` has `renderEventOptions`, cursor/menu helpers, `getInterests`, error/message helpers, draft save/restore, `selectEvent`, `detectCity`, `handleIdUpload`, `isValidEmail`, `validateForm`, notification/audio helpers, Canvas helpers `drawWrappedText`/`drawQrPlaceholder`/`generatePass`, response/url helpers and `submitRegistration`. `login.html` has one submit async handler.

Listeners include click/change/input/focus/blur/submit/mousemove/mouseover/mouseout/scroll/resize/keydown plus observer callbacks and inline image error/menu handlers. No custom events or DOMContentLoaded handler is needed because scripts load after their DOM. The generated event listeners are bound once after `renderEventOptions`, replacing the earlier duplicate binding pattern.

## 9. CSS/Tailwind
All rendered styling is custom CSS. CSS variables provide blue/cyan/lime/dark palette, cards, buttons, spacing and typography. Flexbox powers navs/CTAs/ticker/gallery/chips; Grid powers cards/events/panels/footer/form. Glass blur, gradients, shadows, transforms/transitions/keyframes and reduced-motion support preserve the original theme. Tailwind CDN/config was removed as unused, producing cleaner loading and a single styling approach.

## 10. Canvas pass
After successful registration, `generatePass` uses server `registrationId`, looks up selected event date/venue from shared data, and draws CampusConnect badge/logo, name, selected event, college/department, ID, event date, venue, generated date, QR placeholder and entry note. If FileReader data is available it loads and clips the uploaded college-ID image into the pass before refreshing the PNG anchor URL. Canvas remains 760×420, responsive through CSS, and anchor `download` remains functional. QR is explicitly a visual placeholder, not a scannable ticket code.

## 11. Login demo
`login.html` offers keyboard-accessible username/password fields, Fetch POST `/login`, button loading state and ARIA-live success/failure text. It documents `admin / 1234` directly because this is a routing demonstration. It has no credential storage, hashing, session, token, protected page or authentication guarantee.

## 12. Data flow
User opens homepage → shared events render → opens registration → draft restores → type/select/upload/location interactions update DOM/local draft → submit validates → JSON POST `/register` → Express validates against shared event list → 201 JSON with registration ID → success UI/notification/audio → Canvas creates PNG and optional ID image render → download anchor. Error branches retain form and show validation/server messages. Nothing persists after server restart/refresh beyond browser draft before success.

## 13. Responsive/accessibility
Homepage uses breakpoints 1024/820/640 and reduced motion; registration uses 900/768/560/500. Cards and fields reflow through Grid/Flex. Focus-visible remains, menu ARIA is updated, Escape closes mobile menu, and interest checkbox change supports keyboard selection. Remaining accessibility work: focus trap/return semantics for modal menu, custom cursor should be disabled for coarse pointers, and all remote media should receive robust local fallbacks.

## 14. Security review
Improved: server validates actual submitted fields, email/phone/event allowlist/interests, returns JSON field hints, generates server-side rather than timestamp pass IDs, and denies static dotfiles. Still lab-only: wildcard CORS; hardcoded plaintext demo login; no persistence/auth; no HTTPS/security headers/rate limits; broad static directory; no schema package/body limits/error middleware; local MIME-only file check; third-party geocoding; predictable in-memory IDs reset on restart; non-real QR. These limitations are appropriate to disclose for an MCA lab, not production.

## 15. Code quality
Strengths: one event source for browser/server, clearer payload parity, server-issued IDs, less duplicate event binding, removed unused Tailwind, preserved design/APIs, and beginner-readable functions. Remaining cleanup opportunities: extract duplicated page CSS/navigation into a shared stylesheet, replace inline handlers/styles, debounce draft writes, make cursor pointer-aware, use a public static directory, and add small route/form tests. The project intentionally avoids enterprise additions such as database/JWT/Docker.

## 16. Assignment checklist
| Requirement | Status | Evidence |
|---|---|---|
| Express/static frontend | Yes | server.js |
| JSON registration Fetch | Yes | app.js/server.js |
| Server validation | Yes (lab level) | required/type/email/phone/event/interests checks |
| Shared event data | Yes | events.js used by all layers |
| Server registration ID | Yes | 201 `CC2026-1001` pattern |
| Canvas/download pass | Yes | app.js Canvas 2D |
| Browser APIs | Yes | storage/geo/file/notification/canvas |
| Login route/client demo | Yes (demo) | server.js/login.html |
| Database/real auth/event CRUD | No | intentionally future scope |
| Production security/tests | Partial/No | documented limitations |

## 17. Viva questions
1. Why `events.js`? One source prevents homepage/form/server event mismatch. 2. Why is it both global and CommonJS? Browser reads global, Node requires module export. 3. What does `/register` return? 201 success, message, city and registration ID. 4. Why server ID? Client timestamp IDs are forgeable and not authoritative. 5. Does server save ID? No, counter is memory-only. 6. Why event allowlist? Prevents arbitrary submitted events. 7. What fields are now sent? Name/email/phone/college ID/department/college/event/interests/city. 8. Is ID image uploaded? No, FileReader keeps it client-side. 9. Why Canvas re-renders download URL after image load? Image loading is asynchronous. 10. Is QR valid? No, placeholder only. 11. Why remove Tailwind? No utility classes used it. 12. What checks email? Same simple regex client/server. 13. Phone rule? Exactly ten digits. 14. What saves draft? LocalStorage. 15. Can it save File? No. 16. How city is found? Geolocation then Nominatim Fetch. 17. Why notification permission after submit? Browser user gesture. 18. Login credentials? admin/1234 demo only. 19. Login status on failure? 401. 20. What does 201 mean? New registration acceptance, though it is not persisted. 21. Why no database? Assignment intentionally stays lightweight. 22. Why no real auth? Login demonstrates routing only. 23. Main security remaining issue? No persistence/auth/security middleware. 24. Why CORS needs tightening later? `*` allows any origin. 25. What responsive breakpoints homepage? 1024/820/640. 26. Why focus indicators? Keyboard accessibility. 27. How does mobile menu close? button/link/Escape. 28. Why use `textContent`? Avoid injecting entered values as HTML. 29. Why not trust client validation? Direct callers bypass it. 30. Next realistic feature? Persist validated registrations with a database.

## 18. Final verdict
The revised project is submission-ready for a lightweight MCA full-stack lab: it has synchronized event data, enriched client/server registration payload, backend validation, server-issued ID, enhanced Canvas pass, login Fetch demonstration, removed unused Tailwind, updated documentation and retained original visual/browser-API functionality. It is not production-ready and does not claim to be: registrations disappear, authentication is a demo, QR is a placeholder, uploads are local-only, and security/testing need further work. Estimated completion: about 85% for the stated lab scope and 65% for a real event platform. The strongest viva point is the shared event model flowing from homepage to Express validation to Canvas pass.
