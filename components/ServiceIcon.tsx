"use client";

import {
  Stethoscope,
  Heartbeat,
  Syringe,
  Bug,
  Bandaids,
  TestTube,
  BowlFood,
  Scissors,
  Leaf,
  PawPrint,
} from "@phosphor-icons/react";

const MAP = {
  stethoscope: Stethoscope,
  heartbeat: Heartbeat,
  syringe: Syringe,
  bug: Bug,
  bandage: Bandaids,
  testtube: TestTube,
  bowl: BowlFood,
  scissors: Scissors,
  leaf: Leaf,
} as const;

export type IconKey = keyof typeof MAP;

export default function ServiceIcon({
  name,
  className = "size-5",
}: {
  name: string;
  className?: string;
}) {
  const Cmp = MAP[name as IconKey] ?? PawPrint;
  return <Cmp className={className} weight="duotone" />;
}
