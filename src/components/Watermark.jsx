import React from 'react';
// Logo centred on a padded transparent tile (public/the-dot-watermark-tile.png) so repeats have breathing room
const TILE_URL = `${import.meta.env.BASE_URL}the-dot-watermark-tile.png`;

// Repeating logo tile, angled -20deg, 6% opacity, behind content, never clickable.
export default function Watermark({ fixed = false, tile = 150 }) {
  return (
    <div
      aria-hidden="true"
      className={`${fixed ? 'fixed' : 'absolute'} inset-0 overflow-hidden`}
      style={{ pointerEvents: 'none' }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-50%',
          left: '-50%',
          width: '200%',
          height: '200%',
          transform: 'rotate(-20deg)',
          opacity: 0.06,
          backgroundImage: `url("${TILE_URL}")`,
          backgroundRepeat: 'repeat',
          backgroundSize: `${tile}px ${tile}px`,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
