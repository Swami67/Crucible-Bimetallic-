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
    laneLabels: [
      { x: 142, y: 112, text: "LANE ALPHA" },
      { x: 480, y: 112, text: "LANE CENTER" },
      { x: 818, y: 112, text: "LANE OMEGA" },
    ],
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
      const s1 = new MoltenStream({ id: "s1", x: 185, y: 148, w: 22, h: 135, heatRate: 155, active: false });
      const s2 = new MoltenStream({ id: "s2", x: 525, y: 148, w: 22, h: 135, heatRate: 175, active: true });
      const s3 = new MoltenStream({ id: "s3", x: 858, y: 148, w: 22, h: 135, heatRate: 165, active: false });

      const mechanisms = [
        new BimetallicMechanism({
          id: "m1",
          anchorX: 118,
          anchorY: 214,
          side: 1,
          minTemp: 410,
          maxTemp: 465,
          stream: s1,
          label: "CORE A",
        }),
        new BimetallicMechanism({
          id: "m2",
          anchorX: 460,
          anchorY: 214,
          side: 1,
          minTemp: 470,
          maxTemp: 522,
          stream: s2,
          label: "CORE B",
        }),
        new BimetallicMechanism({
          id: "m3",
          anchorX: 792,
          anchorY: 214,
          side: 1,
          minTemp: 435,
          maxTemp: 488,
          stream: s3,
          label: "CORE C",
        }),
      ];

      const levers = [
        new ControlLever({
          id: "l1",
          x: 265,
          y: 496,
          kind: "slag_gate",
          label: "SLAG GATE A",
          targetStreams: [s1],
          initialOn: false,
        }),
        new ControlLever({
          id: "l2",
          x: 840,
          y: 416,
          kind: "slag_gate",
          label: "SLAG GATE B",
          targetStreams: [s3],
          initialOn: false,
        }),
        new ControlLever({
          id: "l3",
          x: 195,
          y: 332,
          kind: "drain",
          label: "DRAIN VALVE",
          initialOn: false,
        }),
      ];

      const crusts = [
        new SlagCrust({ x: 135, y: 496, w: 56, mode: "cycling", cycleDuration: 5.5, phaseOffset: 0.4 }),
        new SlagCrust({ x: 635, y: 496, w: 58, mode: "static" }),
        new SlagCrust({ x: 400, y: 416, w: 52, mode: "cycling", cycleDuration: 5.0, phaseOffset: 2.2 }),
        new SlagCrust({ x: 265, y: 332, w: 52, mode: "static" }),
        new SlagCrust({ x: 660, y: 332, w: 54, mode: "cycling", cycleDuration: 5.2, phaseOffset: 1.3 }),
      ];

      const water = new WaterSystem({
        worldWidth,
        worldHeight,
        surgeInterval: this.surgeInterval,
        waterStages: this.waterStages,
      });

      return { streams: [s1, s2, s3], mechanisms, levers, crusts, water };
    },
  },
];

export function createStageInstance(stageIndex, worldWidth, worldHeight) {
  const def = STAGE_DEFS[stageIndex];
  const entities = def.buildEntities(worldWidth, worldHeight);
  const player = new Player(def.spawn.x, def.spawn.y);

  return {
    def,
    platforms: def.platforms,
    laneLabels: def.laneLabels || [],
    player,
    ...entities,
  };
}
