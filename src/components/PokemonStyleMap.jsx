import { useEffect, useRef } from 'react';
import { Map as MapLibreMap, Marker, NavigationControl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const VOYAGER_RASTER_STYLE = {
  version: 8,
  sources: {
    'carto-voyager': {
      type: 'raster',
      tiles: [
        'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
        'https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
        'https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png'
      ],
      tileSize: 256,
      maxzoom: 19
    }
  },
  layers: [
    {
      id: 'carto-voyager-layer',
      type: 'raster',
      source: 'carto-voyager',
      paint: {
        'raster-saturation': 0.25,
        'raster-contrast': 0.08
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

    const map = new MapLibreMap({
      container: containerRef.current,
      style: VOYAGER_RASTER_STYLE,
      center: initialCenter,
      zoom: is25d ? 17.1 : 15.8,
      pitch: is25d ? 60 : 0,
      bearing: is25d ? -12 : 0,
      attributionControl: false
    });

    map.addControl(new NavigationControl({ showCompass: true, showZoom: false }), 'top-right');

    map.on('load', () => {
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

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (playerMarkerRef.current) {
        playerMarkerRef.current.remove();
        playerMarkerRef.current = null;
      }
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Smooth camera transition when switching 2.5D <-> 2D
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      pitch: is25d ? 60 : 0,
      bearing: is25d ? -12 : 0,
      zoom: is25d ? 17.1 : 15.8,
      duration: 650
    });
  }, [is25d]);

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
        ">${spot.symbol}</span>
        <span style="
          padding:1px 6px;border-radius:999px;font-size:10px;font-weight:800;white-space:nowrap;
          background:${active ? '#085A53' : 'rgba(255,255,255,0.95)'};
          color:${active ? '#fff' : '#16201F'};
          border:1px solid ${active ? '#E79A2E' : '#DCE5E3'};
          box-shadow:0 2px 6px rgba(0,0,0,0.14);
        ">${spot.name.replace(/（.*?）/g, '')}</span>
      `;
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

    if (!playerMarkerRef.current) {
      const el = document.createElement('div');
      el.style.cssText = 'position:relative;width:54px;height:54px;display:grid;place-items:center;pointer-events:none;';
      el.innerHTML = `
        <span style="
          position:absolute;inset:0;border-radius:999px;
          background:rgba(231,154,46,0.24);border:2px solid #E79A2E;
          box-shadow:0 0 0 8px rgba(231,154,46,0.12);
        "></span>
        <img src="/yunlin-peanut-head.png" alt="雲林小堅果" style="
          position:relative;width:32px;height:32px;border-radius:999px;
          border:2.5px solid #fff;background:#FEF5E6;object-fit:cover;
          box-shadow:0 4px 10px rgba(0,0,0,0.25);
        "/>
      `;
      playerMarkerRef.current = new Marker({ element: el, anchor: 'center' })
        .setLngLat([pLng, pLat])
        .addTo(map);
    } else {
      playerMarkerRef.current.setLngLat([pLng, pLat]);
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
  }, [userPos, selectedSpot, spots]);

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
