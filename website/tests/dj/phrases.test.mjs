import test from "node:test";
import assert from "node:assert/strict";
import { TRACKS, layersForBar, validateTrack } from "../../src/assets/js/dj/tracks.js";

test("four-bar phrases stay on the grid and repeat", () => {
  for (const track of TRACKS) {
    for (let bar = 0; bar < 4; bar++) {
      const layers = layersForBar(track, bar);
      assert.deepEqual(validateTrack({ ...track, layers }), []);
      assert.deepEqual(layersForBar(track, bar + 4), layers);
    }
    if (track.answer) {
      assert.ok(layersForBar(track, 1).lead.every(n => n === null));
      assert.notDeepEqual(layersForBar(track, 3).lead, track.layers.lead);
    }
  }
});
