import { useEffect, useRef } from 'react';
import { Map as MapLibreMap, Marker, NavigationControl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const NLSC_EMAP_STYLE = {
  version: 8,
  sources: {
    'nlsc-emap': {
      type: 'raster',
      tiles: [
        'https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/{z}/{y}/{x}'
      ],
      tileSize: 256,
      maxzoom: 19
    }
  },
  layers: [
    {
      id: 'nlsc-emap-layer',
      type: 'raster',
      source: 'nlsc-emap',
      paint: {
        'raster-saturation': 0.15,
        'raster-contrast': 0.05
      }
    }
  ]
};

export default function PokemonStyleMap({
  spots,
  selectedSpot,
  scanFilter,
  mode, // '2.5d' | '2d'
  userPos,
  heading = null,
  followHeading = false,
  targetBearing = null,
  playerAvatar = '/nuts/peanut.png',
  playerName = '小花生',
  onSelectSpot
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const playerMarkerRef = useRef(null);
  const is25d = mode === '2.5d';

  // Initialize MapLibre instance
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter = userPos
      ? [userPos.lng, userPos.lat]
      : [selectedSpot.lng, selectedSpot.lat];

    let map = null;
    try {
      map = new MapLibreMap({
        container: containerRef.current,
        style: NLSC_EMAP_STYLE,
        center: initialCenter,
        zoom: is25d ? 17.1 : 15.8,
        pitch: is25d ? 60 : 0,
        bearing: is25d ? -12 : 0,
        attributionControl: false
      });

      map.addControl(new NavigationControl({ showCompass: true, showZoom: false }), 'top-right');

      map.on('load', () => {
        if (!map) return;
        map.addSource('guide-line', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] }
        });
        map.addLayer({
          id: 'guide-line-layer',
          type: 'line',
          source: 'guide-line',
          paint: {
            'line-color': '#E79A2E',
            'line-width': 4,
            'line-dasharray': [2, 2]
          }
        });
      });

      mapRef.current = map;
    } catch {
      mapRef.current = null;
    }

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (playerMarkerRef.current) {
        playerMarkerRef.current.remove();
        playerMarkerRef.current = null;
      }
      if (map) map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Smooth camera transition when switching 2.5D <-> 2D or rotating via gyroscope
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      pitch: is25d ? 60 : 0,
      bearing: followHeading && heading != null ? heading : is25d ? -12 : 0,
      zoom: is25d ? 17.1 : 15.8,
      duration: followHeading ? 220 : 650
    });
  }, [is25d, followHeading, heading]);

  // Keep Little Nut (player) centered when GPS is active; otherwise center on selected spot
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (userPos) {
      map.easeTo({
        center: [userPos.lng, userPos.lat],
        duration: 500
      });
    } else if (selectedSpot) {
      map.easeTo({
        center: [selectedSpot.lng, selectedSpot.lat],
        duration: 550
      });
    }
  }, [userPos, selectedSpot]);

  // Render spot markers (upright pins anchored to real street coordinates)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = spots.map((spot) => {
      const active = spot.id === selectedSpot?.id;
      const matches = scanFilter === 'all' || spot.kind === scanFilter;
      const bg =
        spot.kind === 'quest' ? '#D94E28' : spot.kind === 'shop' ? '#12703C' : '#085A53';

      const el = document.createElement('button');
      el.type = 'button';
      el.style.cssText = `
        display:flex;flex-direction:column;align-items:center;gap:2px;
        background:none;border:0;padding:0;cursor:pointer;
        opacity:${matches ? '1' : '0.28'};
        transform:${active ? 'scale(1.12)' : 'scale(1)'};
        transition:transform 0.2s, opacity 0.2s;
      `;
      el.innerHTML = `
        <span style="
          display:grid;place-items:center;width:28px;height:28px;border-radius:10px;
          background:${bg};color:#fff;font-weight:900;font-size:13px;
          border:${active ? '3px solid #FFD23F' : '2px solid #fff'};
          box-shadow:0 5px 12px rgba(0,0,0,0.28);
        "></span>
        <span style="
          padding:1px 6px;border-radius:999px;font-size:10px;font-weight:800;white-space:nowrap;
          background:${active ? '#085A53' : 'rgba(255,255,255,0.95)'};
          color:${active ? '#fff' : '#16201F'};
          border:1px solid ${active ? '#E79A2E' : '#DCE5E3'};
          box-shadow:0 2px 6px rgba(0,0,0,0.14);
        "></span>
      `;
      // Spot names come from public submissions, so they are never parsed as HTML.
      const [symbolEl, nameEl] = el.querySelectorAll('span');
      symbolEl.textContent = spot.symbol;
      nameEl.textContent = spot.name.replace(/（.*?）/g, '');
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectSpot(spot.id);
      });

      return new Marker({ element: el, anchor: 'bottom' })
        .setLngLat([spot.lng, spot.lat])
        .addTo(map);
    });
  }, [spots, selectedSpot, scanFilter, onSelectSpot]);

  // Render player Little Nut marker + guidance line
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const pLng = userPos ? userPos.lng : spots[0].lng;
    const pLat = userPos ? userPos.lat : spots[0].lat;
    const mapBearing = followHeading && heading != null ? heading : is25d ? -12 : 0;
    const relHeading = heading != null ? heading - mapBearing : 0;
    const relTarget = targetBearing != null ? targetBearing - mapBearing : null;

    if (!playerMarkerRef.current) {
      const el = document.createElement('div');
      el.style.cssText = 'position:relative;width:78px;height:78px;display:grid;place-items:center;pointer-events:none;';
      el.innerHTML = `
        <span data-ring="1" style="
          position:absolute;inset:6px;border-radius:999px;
          background:rgba(231,154,46,0.16);border:2px solid rgba(231,154,46,0.85);
          box-shadow:0 0 0 6px rgba(231,154,46,0.1);
        "></span>
        <span data-cone="1" style="
          position:absolute;inset:0;border-radius:999px;
          background:conic-gradient(from -24deg at 50% 50%, rgba(92,186,46,0.36) 0deg, rgba(92,186,46,0.36) 48deg, transparent 48deg);
          opacity:${heading != null ? '1' : '0'};
          transform:rotate(${relHeading}deg);
          transition:transform 0.18s linear, opacity 0.2s;
        "></span>
        <span data-target-ptr="1" style="
          position:absolute;inset:0;
          display:${relTarget != null ? 'block' : 'none'};
          transform:rotate(${relTarget ?? 0}deg);
          transition:transform 0.25s ease-out;
        ">
          <span style="
            position:absolute;top:-2px;left:50%;transform:translateX(-50%);
            width:0;height:0;
            border-left:7px solid transparent;border-right:7px solid transparent;
            border-bottom:13px solid #D94E28;
            filter:drop-shadow(0 2px 3px rgba(0,0,0,0.35));
          "></span>
        </span>
        <span style="
          position:absolute;bottom:16px;width:28px;height:8px;border-radius:999px;
          background:rgba(8,90,83,0.35);filter:blur(2px);
        "></span>
        <img data-player-img="1" src="${playerAvatar}" alt="${playerName}" style="
          position:relative;width:44px;height:44px;margin-bottom:10px;object-fit:contain;
          filter:drop-shadow(0 4px 6px rgba(0,0,0,0.28));
        "/>
      `;
      playerMarkerRef.current = new Marker({ element: el, anchor: 'center' })
        .setLngLat([pLng, pLat])
        .addTo(map);
    } else {
      playerMarkerRef.current.setLngLat([pLng, pLat]);
      const root = playerMarkerRef.current.getElement();
      const imgEl = root.querySelector('[data-player-img="1"]');
      if (imgEl && imgEl.getAttribute('src') !== playerAvatar) {
        imgEl.setAttribute('src', playerAvatar);
        imgEl.setAttribute('alt', playerName);
      }
      const cone = root.querySelector('[data-cone="1"]');
      if (cone) {
        cone.style.opacity = heading != null ? '1' : '0';
        cone.style.transform = `rotate(${relHeading}deg)`;
      }
      const ptr = root.querySelector('[data-target-ptr="1"]');
      if (ptr) {
        ptr.style.display = relTarget != null ? 'block' : 'none';
        if (relTarget != null) {
          ptr.style.transform = `rotate(${relTarget}deg)`;
        }
      }
    }

    const src = map.getSource('guide-line');
    if (src && selectedSpot) {
      src.setData({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: [
                [pLng, pLat],
                [selectedSpot.lng, selectedSpot.lat]
              ]
            }
          }
        ]
      });
    }
  }, [userPos, selectedSpot, spots, heading, followHeading, targetBearing, is25d, playerAvatar, playerName]);

  return (
    <div className="relative w-full h-[350px] sm:h-[420px] bg-[#DCEFE8]">
      <div ref={containerRef} className="w-full h-full" />
      {/* Atmospheric sky/horizon fade in 2.5D mode */}
      {is25d && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-16"
          style={{
            background: 'linear-gradient(to bottom, rgba(212, 241, 244, 0.88), rgba(212, 241, 244, 0))'
          }}
        />
      )}
    </div>
  );
}
