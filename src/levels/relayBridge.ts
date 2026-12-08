import type { Circuit } from '@/types';

export interface RelayBridgeSpec {
  bridgeX: number;
  bridgeY: number;
  bridgeLength: number;
  circuit?: Circuit;
}

/** Bridge coordinates are tile indices, with the first tile at the left edge. */
export function readRelayBridge(spec: Record<string, unknown>): RelayBridgeSpec | undefined {
  const { bridgeX, bridgeY, bridgeLength, circuit } = spec;
  if (
    typeof bridgeX !== 'number' ||
    !Number.isInteger(bridgeX) ||
    bridgeX < 0 ||
    typeof bridgeY !== 'number' ||
    !Number.isInteger(bridgeY) ||
    bridgeY < 0 ||
    typeof bridgeLength !== 'number' ||
    !Number.isInteger(bridgeLength) ||
    bridgeLength < 1 ||
    (circuit !== undefined && circuit !== 'A' && circuit !== 'B')
  ) {
    return undefined;
  }
  return { bridgeX, bridgeY, bridgeLength, circuit };
}
