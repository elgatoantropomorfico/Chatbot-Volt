'use client';

import dynamic from 'next/dynamic';

const VoltLiquidArchCalibration = dynamic(
  () =>
    import('@/components/energy/liquid-arch/VoltLiquidArchCalibration').then(
      (m) => m.VoltLiquidArchCalibration,
    ),
  { ssr: false },
);

/**
 * Isolated artistic calibration for VoltLiquidArch.
 * Not linked from marketing nav — open directly:
 *   /lab/liquid-arch
 */
export default function LiquidArchLabPage() {
  return <VoltLiquidArchCalibration />;
}
