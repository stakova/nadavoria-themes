# Themes for Nadavoria

Themes for [Nadavoria](https://github.com/stakova/nadavoria), a music player for Windows. They are for version
0.2.0 and newer: in the app, open **Settings → Theme**, and choose **Get** under **More themes**.

A **light** theme dresses the player, the page and the floating lyrics, and stands still but for the progress line. It
costs little more than the app's own look. The two in pixel art, Last Train and Wayang, are light too, but they move, and
they leave the floating lyrics plain. A **heavy** one also has a scene beside the page that changes with the song, and needs more of the
processor.

What they need while a song plays, in percent of one processor core, and memory:

| | Processor | More than the app's own look | Memory |
|---|---|---|---|
| Nadavoria, the app's own look | 1.2 % | | 19 to 21 MB |
| Batik Tulis Light | 1.5 % | 0.3 | 24 to 28 MB |
| Blueprint Light | 1.4 % | 0.2 | 24 to 25 MB |
| Night Atlas Light | 1.4 % | 0.2 | 24 to 26 MB |
| Papercut Light | 1.4 % | 0.2 | 24 to 26 MB |
| Terrarium Light | 1.5 % | 0.3 | 25 to 26 MB |
| Last Train | 1.7 % | 0.5 | 20 to 21 MB |
| Wayang | 1.3 % | 0.1 | 20 MB |
| Batik Tulis | 4.2 % | 3.0 | 30 to 36 MB |
| Blueprint | 7.5 % | 6.2 | 27 to 29 MB |
| Night Atlas | 5.1 % | 3.9 | 30 to 33 MB |
| Papercut | 5.3 % | 4.1 | 34 to 40 MB |
| Terrarium | 5.6 % | 4.4 | 35 to 41 MB |

Measured on 2026-12-26 with Nadavoria 0.2.0 on a Ryzen 5 8645HS, in a window of 1344 x 892 pixels at 125 % scaling. Each is
the average of songs at five places, twice, counted in processor cycles. Memory is the private working set.

## Light

| | | |
|:-:|:-:|:-:|
| ![](pictures/batik-light.jpg)<br>Batik Tulis Light | ![](pictures/blueprint-light.jpg)<br>Blueprint Light | ![](pictures/atlas-light.jpg)<br>Night Atlas Light |
| ![](pictures/papercut-light.jpg)<br>Papercut Light | ![](pictures/terrarium-light.jpg)<br>Terrarium Light | |
| ![](pictures/train.jpg)<br>Last Train | ![](pictures/wayang.jpg)<br>Wayang | |

## Heavy

| | | |
|:-:|:-:|:-:|
| ![](pictures/batik.jpg)<br>Batik Tulis | ![](pictures/blueprint.jpg)<br>Blueprint | ![](pictures/atlas.jpg)<br>Night Atlas |
| ![](pictures/papercut.jpg)<br>Papercut | ![](pictures/terrarium.jpg)<br>Terrarium | |

## Make one

You need Python with Pillow, Microsoft Edge, and a `nadavoria.exe` that knows `--check-theme`.

1. Copy `themes/papercut-light/` to `themes/<id>/`. An id has up to 40 of `a-z`, `0-9` and `-`.
2. Write the name and one sentence into `about.txt`, colours and fonts into `look.json`, and draw in `draw.js`.
3. Build it. This writes `out/<id>.theme` and a picture, `out/<id>.jpg`, and has the app check the theme:

   ```bash
   NADAVORIA_EXE="<path to>/nadavoria.exe" python tools/build.py <id>
   ```

4. Copy the `.theme` file to `%APPDATA%\Nadavoria\themes\installed\`, start the app, and choose it in Settings.

Without an id, `build.py` builds all themes and lists them in `out/index.json`.

To check a `.theme` file by itself, which prints "fine" or what is wrong with it:

```bash
nadavoria.exe --check-theme <file>.theme
```

To offer a theme to everybody, open a pull request, as [CONTRIBUTING.md](CONTRIBUTING.md) says. The app lists what is in
the newest release here, so each release holds `index.json` and the `.theme` and `.jpg` files of all themes.

### What to draw

`draw.js` adds an object to `THEMES`. Its functions get an SVG group `g` and draw into it with `el(name, attributes, parent)`:

| | Size | Where |
|---|---|---|
| `ground(g)` | 3840 x 2160 | Behind the page. Its lower right corner lies in the window's. |
| `panel(g)` | 2600 x 112 | The player. `y` goes from -24 to 88; what is above 0 rises over its edge. |
| `bar(g, w)` | `w` long | The progress line. Returns a function that gets the place in the song, 0 to 1. |
| `fader(g, h)` | 44 x `h` | A band of the equalizer, upright: `x` goes from -22 to 22, and what is drawn may go 12 over `h` and 12 over 0. Returns a function that gets its place, 0 (the lowest, at `h`) to 1; .5 changes nothing. |
| `float(g)` | 1200 x 600 | The floating lyrics. Its lower edge lies on the window's. |

One unit is one pixel at 100 % scaling. Nothing is stretched: of `panel` and `float` the left half is shown from the left
end and the right half from the right end, as far as the window goes. A floating window can be higher than 600, so let what
stands at its sides go on upwards, to about `y` = -3400.

A floating window can also be wider than the drawing. From 1292 units on, the piece of `float` from 456 to 532 units from
either end is repeated up to the middle, to and fro, so every other time mirrored. Draw no letters, digits or anything with a
direction there.

A heavy theme has `scene(g)` in place of `ground` and `float`, 1200 x 720, which returns a function as `bar` does.

### Rules

The build ends with an error, and says where, if one of these is broken:

- `text` and `dim` have a contrast of at least 4.5 : 1 to `background` and `surface`.
- Above the player, each colour channel of `ground` or `scene` stays less than 40 (of 255) away from `background`. Behind
  the player, below `y` = 2044 of `ground`, anything goes.
- In `float`, everything but the outer 12 pixels has a contrast of at least 4.5 : 1 to `text` and `dim`.
- Only `g`, `path`, `circle`, `ellipse`, `rect`, `line`, `polyline` and `polygon` are used, with clip paths, and gradients
  in `userSpaceOnUse`. There are no masks, filters, blend modes or text.
- Nothing lies further than 10,000 units from the origin.
- The app guesses how long a drawing takes to paint at its own size: at most 20 ms each for `bar` and `fader`, 160 ms for `panel` and 350 ms
  for `float`. Many large shapes over each other, and see-through or clipped ones, cost the most.
- `ground` and `scene` may take 20 seconds by the same guess. A shape has at most 100,000 points, a drawing at most 20,000
  dashes, and a gradient at most 16 colours.

These nobody checks but you:

- On the player, keep clear of the cover, the title, the times and the buttons, in a narrow window too. There is room
  above `y` = 9 and below `y` = 79.
- In `float`, let what lies behind words be soft and without lines.
- A light theme costs at most one percentage point of one processor core more than the app's own look.

A `.theme` file is compressed JSON: data, never code. It holds at most 4 MB, and 16 MB unpacked.

### Pixel art

Last Train and Wayang are pictures of 16 colours instead of drawings. `tools/train.py` and `tools/wayang.py` paint them;
`pixel.json` says how the app puts them together.

## Licence

[GPL-3.0](LICENSE), like the app. The themes hold no fonts; they name fonts of Windows, and Last Train one that is part
of the app.
