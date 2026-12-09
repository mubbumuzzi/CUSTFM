export const SERVICE_3D_SLUGS = [
  "display-replacement",
  "battery-replacement",
  "charging-port-repair",
  "software-repair",
  "hardware-repair",
  "water-damage-diagnosis",
] as const;

export type Service3DSlug = (typeof SERVICE_3D_SLUGS)[number];
