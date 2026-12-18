# Pendulum-Chime Bolometer

A 2D HTML5 canvas logic game. You operate a pendulum-chime bolometer rig in a dark clockmaker attic and map hidden heat sources while the room temperature cycles between expansion and contraction and unsynchronized cuckoo weights drop to block the route.

## How to play
1. Move the mouse (or drag on touch) to aim the sensor beam.
2. Watch the gauge on the right. HOT! means a heat source is on the beam.
3. Click (or press Space) to ping. A line stays on the screen.
4. Slide the rig with A/D or the arrow keys and ping the same source from a new spot at least 50 px away.
5. Where two hot lines cross, the heat source is mapped. Crossings that miss a source drop every weight.

## Controls
- Mouse / touch: aim and ping
- A / D or left / right arrows: move the rig
- Space: ping
- R: restart level
- M: mute

## Levels
Five levels, from a two-node introduction with no weights up to a seven-source final chamber with a strong temperature swing.

## Run it
Open `index.html` in a browser. No build step needed.

## Tech
HTML5 Canvas, vanilla JavaScript, Web Audio API.
