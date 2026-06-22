import { useEffect, useState } from "react";

import { getBuildable } from "./services/api";

import MapView from "./components/MapView";

function App() {
  const [data, setData] = useState<any>(null);

  const [parcelIdx, setParcelIdx] = useState(0);

  const [drawMode, setDrawMode] = useState<"exclude" | "restore" | null>(null);

  useEffect(() => {
    console.log("MapView mounted");
    getBuildable(parcelIdx)
      .then((res) => {
        console.log(res);

        setData(res);
      })

      .catch(console.error);

    return () => {
      console.log("MapView unmounted");
    };
  }, [parcelIdx]);

  if (!data) {
    return (
      <div
        style={{
          textAlign: "center",
          marginTop: "100px",
          fontSize: "32px",
        }}
      >
        Loading GIS data...
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: "1400px",
        margin: "0 auto",
        padding: "20px",
        textAlign: "center",
      }}
    >
      <h1
        style={{
          fontSize: "64px",
          marginBottom: "20px",
        }}
      >
        Buildable Land Analysis
      </h1>

      {/* Parcel Selector */}

      <div
        style={{
          marginBottom: "20px",
          fontSize: "20px",
        }}
      >
        <label>Select Parcel:</label>

        <select
          value={parcelIdx}
          onChange={(e) => setParcelIdx(Number(e.target.value))}
          style={{
            marginLeft: "10px",

            padding: "8px",

            fontSize: "16px",
          }}
        >
          {[...Array(20)].map((_, i) => (
            <option key={i} value={i}>
              Parcel {i}
            </option>
          ))}
        </select>
      </div>

      {/* Draw Buttons */}

      <div
        style={{
          display: "flex",

          justifyContent: "center",

          gap: "20px",

          marginBottom: "20px",
        }}
      >
        <button
          onClick={() => setDrawMode("exclude")}
          style={{
            padding: "10px 20px",

            fontSize: "16px",

            cursor: "pointer",
          }}
        >
          Exclude Mode
        </button>

        <button
          onClick={() => setDrawMode("restore")}
          style={{
            padding: "10px 20px",

            fontSize: "16px",

            cursor: "pointer",
          }}
        >
          Restore Mode
        </button>
      </div>

      <p
        style={{
          fontSize: "18px",

          marginBottom: "20px",
        }}
      >
        Current Mode: <strong>{drawMode ?? "None"}</strong>
      </p>

      {/* Legend */}

      <div
        style={{
          display: "flex",

          justifyContent: "center",

          gap: "30px",

          fontSize: "20px",

          marginBottom: "20px",
        }}
      >
        <span>🟩 Buildable Area</span>

        <span>🟥 Excluded Area</span>

        <span>🟦 Parcel Boundary</span>
      </div>

      {/* Statistics */}

      <div
        style={{
          marginBottom: "20px",

          fontSize: "24px",
        }}
      >
        <p>Parcel Area: {data.parcel_area_m2.toFixed(2)} m²</p>

        <p>Excluded Area: {data.excluded[0].area_m2.toFixed(2)} m²</p>

        <p>Buildable Area: {data.buildable_area_m2.toFixed(2)} m²</p>
      </div>

      <MapView
        data={data}
        drawMode={drawMode}
        parcelIdx={parcelIdx}
        setData={setData}
      />
    </div>
  );
}

export default App;
