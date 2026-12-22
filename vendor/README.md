# Third-party assets

The browser PDF dependencies are vendored so the site does not need a runtime
CDN connection:

- `pdf-lib.min.js` 1.17.1 — MIT
- `fontkit.min.js` 1.1.1 — MIT
- `regenerator-runtime.min.js` 0.14.1 — MIT
- `pdf.min.js` and `pdf.worker.min.js` 3.11.174 — Apache-2.0
- `bhasha-ime-injector.js` from `@bhashaime/core` 1.1.0 — MIT; loaded locally
  only when English-to-Gujarati typing is selected
- `NotoSansGujarati-Bold.ttf` — SIL Open Font License

License notices are in `vendor/licenses/`.
