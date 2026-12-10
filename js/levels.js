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

      const mechanisms = [
        new BimetallicMechanism({
          id: "m1",
          anchorX: 212,
          anchorY: 218,
          side: 1,
          minTemp: 380,
          maxTemp: 465,
          stream: s1,
          label: "LATCH A",
        }),
        new BimetallicMechanism({
          id: "m2",
          anchorX: 738,
          anchorY: 218,
          side: 1,
          minTemp: 430,
          maxTemp: 510,
          stream: s2,
          label: "LATCH B",
        }),
      ];

      const levers = [
        new ControlLever({
          id: "l1",
          x: 470,
          y: 492,
          kind: "slag_gate",
          label: "SLAG GATE A",
          targetStreams: [s1],
          initialOn: false,
        }),
        new ControlLever({
          id: "l2",
          x: 560,
          y: 345,
          kind: "drain",
          label: "DRAIN VALVE",
          initialOn: false,
        }),
      ];

      const crusts = [
        new SlagCrust({ x: 395, y: 345, w: 56, mode: "static" }),
        new SlagCrust({ x: 175, y: 410, w: 54, mode: "cycling", cycleDuration: 7.0, phaseOffset: 1.0 }),
        new SlagCrust({ x: 610, y: 492, w: 62, mode: "cycling", cycleDuration: 6.5, phaseOffset: 3.1 }),
      ];

      const water = new WaterSystem({
        worldWidth,
        worldHeight,
        surgeInterval: this.surgeInterval,
        waterStages: this.waterStages,
      });

      return { streams: [s1, s2], mechanisms, levers, crusts, water };
    },
  },
  {
    number: 2,
    name: "Smelting Hall Omega",
    subtitle: "Crucible Core",
    hint: "3 tight latches & 2 lower slag gates! Watch cooling crusts and time the 10s surges.",
    spawn: { x: 466, y: 450 },
    waterStages: [528, 464, 392, 312, 222],
    surgeInterval: 10.0,
    platforms: [
      { x: 0, y: 496, w: 960, h: 44 },     // Foundry floor
      { x: 40, y: 416, w: 195, h: 16 },    // Lower-left catwalk
      { x: 355, y: 416, w: 250, h: 16 },   // Lower-center platform
      { x: 725, y: 416, w: 195, h: 16 },   // Lower-right catwalk (Gate B)
      { x: 145, y: 332, w: 230, h: 16 },   // Mid-left wing (Drain Valve)
      { x: 585, y: 332, w: 230, h: 16 },   // Mid-right wing
      { x: 35, y: 248, w: 215, h: 16 },    // Core Upper-Left
      { x: 365, y: 248, w: 230, h: 16 },   // Core Crown Center
      { x: 710, y: 248, w: 215, h: 16 },   // Core Upper-Right
    ],
    buildEntities(worldWidth, worldHeight) {
      return { streams: [], mechanisms: [], levers: [], crusts: [], water: null };
    },
  },
];
