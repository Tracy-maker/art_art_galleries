# Public salon verification

The browser suite targets a loopback-only Next server. It does not send real mail, write Sanity records, or send analytics outside the loopback site. The test browser intercepts all inquiry submissions and the optional metrics scenario. The synthetic Sanity fixture is a process preload only; the application has no demo-data switch.

```sh
npm ci
npx tsc --noEmit
npm run lint
node --experimental-strip-types --test tests/public-salon-presentation.test.mjs

# Terminal 1 (local verification only):
GAO_PUBLIC_LOOPBACK_TEST=true \
  NODE_OPTIONS="--require=$PWD/tests/public-salon-sanity-fixture.cjs" \
  npm run dev -- --hostname 127.0.0.1 --port 4317

# Terminal 2, with Playwright and Chromium installed:
GAO_PUBLIC_LOOPBACK_TEST=true node --test tests/public-salon.browser.cjs
```

If Playwright or Chromium is installed outside the repository, point `GAO_PLAYWRIGHT` to the Playwright package and `GAO_CHROMIUM` to the Chromium executable. To include the passive metrics scenario, restart the local server with `GAO_ANON_METRICS_ENABLED=true GAO_STUDIO_ENABLED=true` and set `GAO_TEST_ANON_METRICS=true` for the test process. Do not reuse those flags for production by default.
