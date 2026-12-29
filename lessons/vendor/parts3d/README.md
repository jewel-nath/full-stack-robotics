# Real parts in 3D

The shapes of `esp32-devkitc`, `hc-sr04`, `vl53l0x` and `breadboard` come from the **[Electronic Parts 3D Library](https://github.com/sin1n24/electronic-parts-3d)** by [sin1's studio](https://sin1.studio/electronic-parts-3d/), version 1.15.0 of 2026-12-29, under the [Creative Commons Attribution 4.0 licence](https://creativecommons.org/licenses/by/4.0/). Each page that shows one names it. Thank you!

**What we changed:** the files are packed anew (`tools/part.js`), the normals are computed here, the breadboard has lost its base plate, and the can of a crystal has the colour of steel. The `.webp` pictures are taken from them. The resistor is our own drawing, `drawing/real.js`.

**What they are:** drawn from data sheets, and not measured on real parts by the library's author. Some heights and small parts are estimated. They show what a part looks like, so no lesson takes a size for a sum from them. The names at the pins are ours, each with its source in `drawing/shelf.js`.

**Another part:** take a `.3mf` whose licence is CC BY 4.0 or MIT, name it here, and run

    node tools/part.js <file.3mf> <name>
    node tools/part.js stills

Before that it gets its line in `SHELF`, in `drawing/shelf.js`. The library's folder `Espressif/` is under CC BY-SA 4.0, and is left out for that reason.

**Which parts come next, and where:** [docs/real-parts.md](../../../docs/real-parts.md).
