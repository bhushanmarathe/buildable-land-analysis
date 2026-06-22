import { useRef, useState, useEffect } from "react";

import Map, { Source, Layer, type MapRef } from "react-map-gl/maplibre";

import "maplibre-gl/dist/maplibre-gl.css";

import { applyEdit } from "../services/api";

import * as turf from "@turf/turf";

export default function MapView({ data, drawMode, parcelIdx, setData }: any) {
  const mapRef = useRef<MapRef>(null);

  const [drawPoints, setDrawPoints] = useState<number[][]>([]);

  useEffect(() => {
    console.log("MapView mounted");

    return () => {
      console.log("MapView unmounted");
    };
  }, []);

  const parcelFeature = {
    type: "Feature" as const,

    geometry: data.parcel_geometry,

    properties: {},
  };

  // ADD HERE
  console.log("Parcel Geometry:");
  console.log(data.parcel_geometry);

  console.log(JSON.stringify(data.parcel_geometry.coordinates, null, 2));

  const center = turf.center(parcelFeature);

  const [lng, lat] = center.geometry.coordinates;

  console.log("Map center:", lng, lat);

  console.log(
    "Parcel geometry:",
    JSON.stringify(data.parcel_geometry, null, 2),
  );

  const handleMapClick = (e: any) => {
    console.log("Clicked:", e.lngLat.lng, e.lngLat.lat);
    if (!drawMode) return;

    const pointLng = e.lngLat.lng;

    const pointLat = e.lngLat.lat;

    console.log("Point Added:", [pointLng, pointLat]);

    setDrawPoints((prev) => {
      const updated = [...prev, [pointLng, pointLat]];

      console.log("Updated Points:", updated);

      return updated;
    });
  };

  const manualPolygon =
    drawPoints.length >= 3
      ? {
          type: "Feature",

          geometry: {
            type: "Polygon",

            coordinates: [[...drawPoints, drawPoints[0]]],
          },

          properties: {},
        }
      : null;

  console.log("drawPoints:", drawPoints);

  console.log("drawPoints length:", drawPoints.length);

  console.log("manualPolygon:", manualPolygon);

  const finishDrawing = async () => {
    console.log("FINISH CLICKED");

    if (!manualPolygon) {
      alert("Need at least 3 points");

      return;
    }

    try {
      const updated = await applyEdit(
        parcelIdx,

        manualPolygon.geometry,

        drawMode,
      );

      console.log(updated);

      setData(updated);

      setDrawPoints([]);
    } catch (err) {
      console.error(err);
    }
  };

  const clearDrawing = () => {
    console.log("CLEAR CLICKED");

    setDrawPoints([]);
  };

  const parcelLayer = {
    id: "parcel",

    type: "fill",

    paint: {
      "fill-color": "#0000ff",

      "fill-opacity": 0.2,
    },
  };

  const excludedLayer = {
    id: "excluded",

    type: "fill",

    paint: {
      "fill-color": "#ff0000",

      "fill-opacity": 0.5,
    },
  };

  const buildableLayer = {
    id: "buildable",

    type: "fill",

    paint: {
      "fill-color": "#00ff00",

      "fill-opacity": 0.5,
    },
  };

  return (
    <>
      <div
        style={{
          display: "flex",

          justifyContent: "center",

          alignItems: "center",

          gap: "20px",

          marginBottom: "15px",

          position: "relative",

          zIndex: 1000,
        }}
      >
        <p
          style={{
            fontSize: "18px",

            margin: 0,
          }}
        >
          Points Selected: {drawPoints.length}
        </p>

        <button
          onClick={finishDrawing}
          disabled={drawPoints.length < 3}
          style={{
            padding: "10px 20px",

            cursor: "pointer",

            fontSize: "16px",
          }}
        >
          Finish Drawing
        </button>

        <button
          onClick={clearDrawing}
          style={{
            padding: "10px 20px",

            cursor: "pointer",

            fontSize: "16px",
          }}
        >
          Clear
        </button>
      </div>

      <Map
        ref={mapRef}
        onClick={handleMapClick}
        initialViewState={{
          longitude: lng,

          latitude: lat,

          zoom: 16,
        }}
        style={{
          width: "100%",

          height: "700px",

          zIndex: 1,
        }}
        mapStyle="https://demotiles.maplibre.org/style.json"
      >
        <Source id="parcel-source" type="geojson" data={parcelFeature}>
          <Layer {...(parcelLayer as any)} />
        </Source>

        <Source
          id="excluded-source"
          type="geojson"
          data={{
            type: "Feature",

            geometry: data.excluded_geometry,

            properties: {},
          }}
        >
          <Layer {...(excludedLayer as any)} />
        </Source>

        <Source
          id="buildable-source"
          type="geojson"
          data={{
            type: "Feature",

            geometry: data.buildable_geometry,

            properties: {},
          }}
        >
          <Layer {...(buildableLayer as any)} />
        </Source>

        {manualPolygon && (
          <Source id="manual-source" type="geojson" data={manualPolygon as any}>
            <Layer
              id="manual-fill"
              type="fill"
              paint={{
                "fill-color": drawMode === "exclude" ? "#ff00ff" : "#00ffff",

                "fill-opacity": 0.7,
              }}
            />

            <Layer
              id="manual-outline"
              type="line"
              paint={{
                "line-color": "#000000",

                "line-width": 3,
              }}
            />
          </Source>
        )}
      </Map>
    </>
  );
}
