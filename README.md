# Fragments and Vertices

## A Woody Shader film

The camera and the jump cuts are inspired by Woody Allen's *Husbands and Wives*.

**Watch it:** https://arturitu.github.io/fragments-and-vertices/

A one-minute vertical film without words, drawn live in the browser with WebGL 2. There is no video file and nothing to install.

The same film comes in three looks. They share the cuts, the acting, the camera and the sound.

- **Planes:** flat facets, cut and painted
- **Ink:** pen on paper
- **Slop:** the one that tries to look real

They play side by side on one page, in step.

## Run it

You need [Node.js](https://nodejs.org) and a browser with WebGL 2.

```
npm start
```

Then open http://127.0.0.1:8000.

**Controls:** space plays and pauses, the left and right arrows jump between shots, M mutes.

## What is where

- `SCRIPT.md`: the story, shot by shot
- `story/`: the film itself (cuts, acting, camera, sets), the Planes look and the finished sound
- `ink/`, `real/`: the other two looks
- `sounds/`: the recordings. `npm run sound` mixes them again (needs ffmpeg)
- `tools/`: local server, sound mix, still frames and the preparation of the Slop characters

## Credits

The idea of a short film drawn live by shaders comes from [ding-shader](https://github.com/gokayfem/ding-shader) by Gökay Aydoğan. [shader-skills](https://github.com/gokayfem/shader-skills) and [glsl-studies](https://github.com/gokayfem/glsl-studies), by the same author, were studied at the start of the project. The shaders here were written for this film.

The titles are set in Goudy Bookletter 1911 by Barry Schwartz, under the [SIL Open Font License](fonts/OFL.txt).

All recordings, character models and textures are CC0. See [sounds/CREDITS.md](sounds/CREDITS.md) and [real/CREDITS.md](real/CREDITS.md).
