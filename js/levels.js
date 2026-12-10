// js/levels.js — Two distinct playable foundry smelting hall stages

import { MoltenStream, BimetallicMechanism } from "./mechanisms.js";
import { WaterSystem, ControlLever, SlagCrust } from "./hazards.js";
import { Player } from "./player.js";

export const STAGE_DEFS = [
  {
    number: 1,
    name: "Smelting Hall Alpha",
    subtitle: "Calibration Bay",
    hint: "Pull floor SLAG GATE before 10s surge, then bend strips into the green heat bracket!",
    spawn: { x: 110, y: 446 },
    waterStages: [526, 462, 388, 308, 220],
    surgeInterval: 10.0,
    platforms: [
      { x: 0, y: 492, w: 960, h: 48 },     // Foundry floor
      { x: 55, y: 410, w: 230, h: 16 },    // Lower-left catwalk
      { x: 675, y: 410, w: 230, h: 16 },   // Lower-right catwalk
      { x: 350, y: 345, w: 260, h: 16 },   // Lower-mid bridge (holds Drain Valve)
      { x: 85, y: 252, w: 260, h: 16 },    // Upper-left calibration bay
      { x: 615, y: 252, w: 260, h: 16 },   // Upper-right calibration bay
    ],
    buildEntities(worldWidth, worldHeight) {
      const s1 = new MoltenStream({ id: "s1", x: 278, y: 152, w: 24, h: 138, heatRate: 125, active: false });
      const s2 = new MoltenStream({ id: "s2", x: 805, y: 152, w: 24, h: 138, heatRate: 145, active: true });

      return { streams: [s1, s2], mechanisms: [], levers: [], crusts: [], water: null };
    },
  },
];
