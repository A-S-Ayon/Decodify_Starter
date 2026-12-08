export interface RelayBridgeSpec {
  bridgeX: number;
  bridgeY: number;
  bridgeLength: number;
}

/** Bridge coordinates are tile indices, with the first tile at the left edge. */
export function readRelayBridge(spec: Record<string, unknown>): RelayBridgeSpec | undefined {
  const { bridgeX, bridgeY, bridgeLength } = spec;
  if (
    typeof bridgeX !== 'number' ||
    !Number.isInteger(bridgeX) ||
    bridgeX < 0 ||
    typeof bridgeY !== 'number' ||
    !Number.isInteger(bridgeY) ||
    bridgeY < 0 ||
    typeof bridgeLength !== 'number' ||
    !Number.isInteger(bridgeLength) ||
    bridgeLength < 1
  ) {
    return undefined;
  }
  return { bridgeX, bridgeY, bridgeLength };
}
