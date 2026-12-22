# Gujarati Kankotri Name Generator

A static, browser-only website for adding a guest name to both pages of the
supplied Gujarati wedding invitation and downloading the personalized PDF.

Names are processed in the browser and are not uploaded to a server or saved.

Choose Gujarati mode to type or paste Gujarati directly, or choose English
phonetic mode to type Gujarati sounds using an English keyboard (for example,
`harSh paTel` becomes `હર્ષ પટેલ`). Review the live preview because personal
name spellings can vary.

## Run locally

From this folder, run:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080`.

## GitHub Pages

The included GitHub Actions workflow publishes the static site when changes are
pushed to the `main` branch. Enable GitHub Pages with GitHub Actions as the
repository's deployment source.

## Privacy before publishing

The supplied invitation PDF is included as the browser's template. It contains
personal names and contact details. A public website or public repository makes
that PDF accessible to anyone, even though generated guest names stay in the
browser. Do not publish the template unless you are comfortable sharing it
publicly.
