# Localization workflow

Locale JSON files are generated artifacts. **Never edit them directly.**

| File | Role | Edited by |
| --- | --- | --- |
| `src/locales/language.csv` | source of truth | you, in a text editor |
| `src/locales/en.json` | generated | `src/locales/convert-to-json.py` |
| `src/locales/vi.json` | generated | `src/locales/convert-to-json.py` |

## Workflow

Run from the repository root. Python 3 is required; no pip packages or virtual environment.

1. Edit `src/locales/language.csv`.
2. Generate the JSON files and check them:

   ```sh
   yarn lang
   yarn check:lang
   ```

3. Commit the CSV together with the generated `en.json` and `vi.json`.

`yarn lang` stops with an error on an invalid key, a duplicate key or a missing translation.

## CSV format

Semicolon-separated, one key per line, three columns:

```csv
Key;English;Vietnamese
ribbon.tab.file;File;Tệp
ribbon.tab.home;Home;Trang chủ
```

* The file starts with a UTF-8 BOM, keep it.
* A key has exactly three levels, `<area>.<group>.<element>`, such as `dialog.common.ok`.
  A dot-separated key becomes nested JSON.
* Provide both translations and preserve placeholders such as `{0}`.
* A value containing `;` is wrapped in double quotes, or the row splits into extra columns.
* A value holds only characters typeable from a keyboard (Vietnamese letters included) and the
  degree sign. A mark the interface needs is an icon, never a character.
* Rows sharing a prefix stay contiguous, label first, so a group reads as one block.

## Text outside the bundle

`public/about.html` is plain HTML and cannot use i18next. It repeats
`dialog.about.disclaimer` in both languages; update the page when that key changes.
`yarn check:lang` fails when they differ.

Rules for using keys in code are in
[development-rules.md](development-rules.md#10-localization).
