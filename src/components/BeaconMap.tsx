import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import { formatCoords, formatRangeShort } from '../data/db';
import type { Lighthouse } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

interface Props {
  lighthouses: Lighthouse[];
  focusLighthouse?: Lighthouse;
  height?: number;
  defaultZoom?: boolean;
  showLocalityStrip?: boolean;
}

export function BeaconMap({
  lighthouses,
  focusLighthouse,
  height = 410,
  defaultZoom = Boolean(focusLighthouse),
  showLocalityStrip = false,
}: Props) {
  const canZoomFocus = Boolean(focusLighthouse);
  const canZoomCollection = !focusLighthouse && lighthouses.length > 0 && lighthouses.length < 100;
  const canZoom = canZoomFocus || canZoomCollection;

  const [zoom, setZoom] = useState(defaultZoom && canZoom);
  const uid = useId().replace(/:/g, '');
  const frameClipId = `lh-frame-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && focusLighthouse) {
      const spanLat = 16;
      const spanLon = 28;
      const s = Math.max(-80, focusLighthouse.lat - spanLat);
      const n = Math.min(82, focusLighthouse.lat + spanLat);
      const w = Math.max(-178, focusLighthouse.lon - spanLon);
      const e = Math.min(178, focusLighthouse.lon + spanLon);
      projection.fitExtent(
        [
          [26, 26],
          [W - 26, H - 26],
        ],
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiPoint',
            coordinates: [
              [w, s],
              [e, n],
              [w, n],
              [e, s],
            ],
          },
        }
      );
      zoomed = true;
    } else if (zoom && lighthouses.length > 0 && canZoomCollection) {
      const lats = lighthouses.map((l) => l.lat);
      const lons = lighthouses.map((l) => l.lon);
      const lonSpan = Math.max(...lons) - Math.min(...lons);
      const latSpan = Math.max(...lats) - Math.min(...lats);
      if (lonSpan < 190) {
        const latPad = Math.max(8, latSpan * 0.35);
        const lonPad = Math.max(12, lonSpan * 0.35);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [Math.max(-178, Math.min(...lons) - lonPad), Math.max(-80, Math.min(...lats) - latPad)],
                [Math.min(178, Math.max(...lons) + lonPad), Math.min(82, Math.max(...lats) + latPad)],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, focusLighthouse, lighthouses, canZoomCollection]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';

  const osmUrl = focusLighthouse
    ? `https://www.openstreetmap.org/?mlat=${focusLighthouse.lat}&mlon=${focusLighthouse.lon}#map=14/${focusLighthouse.lat}/${focusLighthouse.lon}`
    : '';

  const focusXY = focusLighthouse ? project(focusLighthouse.lon, focusLighthouse.lat) : null;

  return (
    <div className="world-map-wrap">
      {canZoom && (
        <div className="map-toolbar">
          <button type="button" className={!zoom ? 'on' : ''} onClick={() => setZoom(false)}>
            World view
          </button>
          <button type="button" className={zoom ? 'on' : ''} onClick={() => setZoom(true)}>
            Zoom to region
          </button>
          <span className="map-toolbar-meta muted">
            {focusLighthouse
              ? `Centered on ${focusLighthouse.name} with regional beacons`
              : `${lighthouses.length} lighthouse${lighthouses.length === 1 ? '' : 's'} plotted`}
          </span>
        </div>
      )}

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            focusLighthouse
              ? `Natural Earth coastal map centered on ${focusLighthouse.name} in ${focusLighthouse.country_name}`
              : `Natural Earth world map showing ${lighthouses.length} coastal, rock, and Great Lakes lighthouses`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            <g>
              {lighthouses
                .filter((l) => l.id !== focusLighthouse?.id)
                .map((l) => {
                  const xy = project(l.lon, l.lat);
                  if (!xy) return null;
                  if (isZoomed && (xy[0] < -16 || xy[0] > W + 16 || xy[1] < -16 || xy[1] > H + 16)) {
                    return null;
                  }
                  return (
                    <Link key={l.id} to={`/lighthouses/${l.id}/`}>
                      <circle
                        className={l.unesco ? 'map-pin-unesco' : 'map-pin-beacon'}
                        cx={xy[0]}
                        cy={xy[1]}
                        r={l.unesco ? 5.2 : 3.9}
                      >
                        <title>{`${l.name} (${l.country_name}) — ${l.light_characteristic} · ${formatRangeShort(l.range_nm)}`}</title>
                      </circle>
                    </Link>
                  );
                })}
            </g>

            {focusLighthouse && focusXY && (
              <g transform={`translate(${focusXY[0]},${focusXY[1]})`}>
                <circle className="map-pin-halo" r={20} />
                <circle className="map-pin-ring" r={11} />
                <circle className="map-pin-active" r={5.5}>
                  <title>{`${focusLighthouse.name} — ${formatCoords(focusLighthouse.lat, focusLighthouse.lon)}`}</title>
                </circle>
              </g>
            )}
          </g>
        </svg>
      </div>

      {showLocalityStrip && focusLighthouse && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>{focusLighthouse.name}</strong>
            <span className="muted">
              {' '}
              &middot; {focusLighthouse.locality}, {focusLighthouse.country_name}
            </span>
            <span className="map-site-tag">{formatCoords(focusLighthouse.lat, focusLighthouse.lon)}</span>
            <p className="muted map-locality-note">
              <span>{focusLighthouse.region_name}</span>
              <span> &middot; Built {focusLighthouse.built_display}</span>
              <span> &middot; {focusLighthouse.light_characteristic}</span>
              <span> &middot; </span>
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}
