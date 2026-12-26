# Site fonts

Fredoka and Instrument Sans (both SIL Open Font License 1.1), subsetted to the characters this site
renders and instanced to the exact axes each role uses. Splitting out unused variable axes cuts
initial font transfer from ~92 kB down to ~51 kB (~44% smaller) while keeping 100% of rendered
glyphs, kerning, ligatures, tabular numerals, and the elastic width/weight bounce on `Sandeep Kumar`.

Files in this directory:

- `fredoka-display.woff2` (`wght=600, wdth=100`): default display headings across all routes (~11 kB).
- `fredoka-name.woff2` (`wght=500..700, wdth=94..125`, `Sandeep Kumar` glyphs only): elastic display
  word letters (`.ld-ch`) with full hover/active width and weight animation (~5 kB).
- `fredoka-weights.woff2` (`wght=500..700, wdth=100`): loaded on demand by `TweakFonts.tsx` only
  when Tweaks opens or a visitor has saved custom tweaks (~20 kB).
- `instrument-sans-text.woff2` (`wght=400..700, wdth=100`): body copy, controls, and tables (~22 kB).
- `instrument-sans-anno.woff2` (`wght=600, wdth=75`): condensed annotations (`.ld-anno`, etc., ~12 kB).

Sources: the Google Fonts "latin" files for `Fredoka:wdth,wght` and `Instrument Sans:wdth,wght`.
To rebuild after adding text with characters outside the set below:

```sh
UNICODES="U+0020-007E,U+00A0,U+00A9,U+00AE,U+00B7,U+00C9,U+00D7,U+00E0-00E4,U+00E7-00EB,U+00ED,U+00F1,U+00F3,U+00F6,U+00FA,U+00FC,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2026,U+20B9,U+2190-2195,U+2197,U+21BA,U+2713,U+2715,U+25A3"
# 1. Subset both source variable fonts to UNICODES with kern,liga,ccmp,locl,tnum,pnum
# 2. Instance role slices with fontTools.varLib.instancer:
#    - fredoka-display.woff2:      wght=600, wdth=100
#    - fredoka-weights.woff2:      wght=500:700, wdth=100
#    - fredoka-name.woff2:         wght=500:700, wdth=94:125 (subset to "Sandeep Kumar")
#    - instrument-sans-text.woff2: wght=400:700, wdth=100
#    - instrument-sans-anno.woff2: wght=600, wdth=75
```

`tests/unit/fonts.test.ts` fails if site text uses a character the fonts don't cover.
