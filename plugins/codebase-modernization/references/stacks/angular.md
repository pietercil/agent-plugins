# Stack reference: Angular

Extra search hints and Target Profile principles for Angular front ends (including AngularJS legacy). Read together with the neutral default. Versions are examples; the Target Profile in `docs/agents/modernization.md` decides.

## Where to look

- **Build units:** `package.json` (Angular and Node versions, scripts), `angular.json`, `tsconfig*.json`, workspace layout (`projects/`, Nx `apps/` and `libs/`). `bower.json`, `gulpfile.js`, `angular.module(` = AngularJS.
- **Entry points:** `main.ts`, `app.config.ts` / `AppModule`, routing (`Routes`, `loadChildren`, `canActivate` guards), route components.
- **Structure:** modules vs standalone components, feature folders, shared/core modules, lazy-loaded areas.
- **State:** services with `BehaviorSubject`, NgRx/Akita stores, `localStorage` usage, global `window` access.
- **Data access:** `HttpClient` calls, interceptors, generated API clients, hard-coded URLs, environment files (`environment*.ts`).
- **Configuration:** `environment*.ts`, `assets/config.json`, build-time vs run-time config.
- **Quality:** `*.spec.ts`, Karma/Jasmine vs Jest, e2e folder (Cypress, Playwright, Protractor), lint config, strictness flags in `tsconfig`.

## Legacy smells to list

- Outdated Angular major version, AngularJS, Protractor, TSLint.
- Business logic in components or templates; components over several hundred lines.
- Direct DOM access, `any` everywhere, `strict` off.
- Subscriptions without teardown; nested subscribes.
- API URLs and tokens in source; secrets in `environment` files.
- Untyped HTTP responses; duplicated DTOs between front end and back end.

## Target Profile additions (suggested)

- Supported Angular LTS; standalone components; strict TypeScript; signals or a single state approach.
- API access only through typed client services (the Seam); components free of HTTP.
- Run-time configuration separate from the build; no secrets in the bundle.
- Component tests at the service Seam with stubbed HTTP; one e2e smoke path per Slice.
- Lint and format enforced in the build.

## Seam hints

`HttpClient` through a service per back-end area; `HttpTestingController` or a stub service for tests; wrap `window`, `localStorage`, timers and router navigation. Back-end responses used as fixtures come from the human, never from a live environment.
