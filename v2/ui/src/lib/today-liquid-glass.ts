export const APPROVED_HERO_ACTIONS = ["create-task", "open-chat"] as const;

export const HIDDEN_HERO_UTILITIES = ["voice", "upload"] as const;

export const SECONDARY_RAIL_STATES = ["rest", "hover", "focus"] as const;
export type SecondaryRailState = (typeof SECONDARY_RAIL_STATES)[number];

export interface SecondaryRailProfile {
  className: string;
  clarity: number;
  edgeLight: number;
  usesPulse: boolean;
}

const RAIL_PROFILES: Record<SecondaryRailState, SecondaryRailProfile> = {
  rest: {
    className: "today-secondary-rail-rest",
    clarity: 0.84,
    edgeLight: 0.24,
    usesPulse: false,
  },
  hover: {
    className: "today-secondary-rail-hover",
    clarity: 0.96,
    edgeLight: 0.56,
    usesPulse: false,
  },
  focus: {
    className: "today-secondary-rail-focus",
    clarity: 1,
    edgeLight: 0.72,
    usesPulse: false,
  },
};

export function resolveSecondaryRailProfile(state: SecondaryRailState) {
  return RAIL_PROFILES[state];
}
