import { useMemo } from 'react';
import type { HMSPeer } from '@100mslive/react-sdk';

export type LayoutMode = 'grid' | 'spotlight' | 'sidebar' | 'focus';

interface LayoutConfig {
  mode: LayoutMode;
  maxTilesPerPage: number;
  containerWidth: number;
  containerHeight: number;
}

interface TileLayout {
  width: number;
  height: number;
  columns: number;
  rows: number;
  aspectRatio: number;
}

const ASPECT_RATIO = 16 / 9;
const MIN_TILE_WIDTH = 240;
const MAX_TILE_WIDTH = 640;

export const useVideoLayout = (
  peers: HMSPeer[],
  config: LayoutConfig
): TileLayout => {
  return useMemo(() => {
    const { mode, maxTilesPerPage, containerWidth, containerHeight } = config;
    const peerCount = Math.min(peers.length, maxTilesPerPage);

    if (peerCount === 0) {
      return {
        width: 0,
        height: 0,
        columns: 0,
        rows: 0,
        aspectRatio: ASPECT_RATIO,
      };
    }

    // Spotlight mode - one large tile
    if (mode === 'spotlight' && peerCount === 1) {
      const width = Math.min(containerWidth * 0.8, MAX_TILE_WIDTH);
      return {
        width,
        height: width / ASPECT_RATIO,
        columns: 1,
        rows: 1,
        aspectRatio: ASPECT_RATIO,
      };
    }

    // Calculate optimal grid layout
    let bestLayout = calculateGridLayout(
      peerCount,
      containerWidth,
      containerHeight
    );

    // Ensure minimum tile size
    if (bestLayout.width < MIN_TILE_WIDTH) {
      const scale = MIN_TILE_WIDTH / bestLayout.width;
      bestLayout = {
        ...bestLayout,
        width: MIN_TILE_WIDTH,
        height: bestLayout.height * scale,
      };
    }

    return {
      ...bestLayout,
      aspectRatio: ASPECT_RATIO,
    };
  }, [peers.length, config]);
};

function calculateGridLayout(
  count: number,
  containerWidth: number,
  containerHeight: number
): Omit<TileLayout, 'aspectRatio'> {
  let bestLayout = {
    width: 0,
    height: 0,
    columns: 1,
    rows: 1,
  };

  // Try different column configurations
  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    
    // Calculate tile dimensions with padding
    const tileWidth = (containerWidth - (cols + 1) * 16) / cols;
    const tileHeight = (containerHeight - (rows + 1) * 16) / rows;
    
    // Determine limiting dimension
    const widthLimited = tileWidth / ASPECT_RATIO;
    const heightLimited = tileHeight * ASPECT_RATIO;
    
    let width, height;
    if (widthLimited <= tileHeight) {
      width = tileWidth;
      height = widthLimited;
    } else {
      width = heightLimited;
      height = tileHeight;
    }
    
    // Keep best (largest) layout
    if (width * height > bestLayout.width * bestLayout.height) {
      bestLayout = { width, height, columns: cols, rows };
    }
  }

  return bestLayout;
}

export const useLayoutMode = (
  peerCount: number,
  hasScreenShare: boolean
): LayoutMode => {
  return useMemo(() => {
    if (hasScreenShare) return 'sidebar';
    if (peerCount === 1) return 'spotlight';
    if (peerCount === 2) return 'focus';
    return 'grid';
  }, [peerCount, hasScreenShare]);
};
