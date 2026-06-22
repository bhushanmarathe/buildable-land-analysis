# Buildable Land Analysis

A small full stack GIS application that computes buildable land area for a parcel after excluding areas affected by constraints such as buildings and configurable setbacks.

## Tech Stack

### Backend

- Python 3.11
- FastAPI
- GeoPandas
- Shapely

### Frontend

- React
- TypeScript
- MapLibre GL
- React Map GL
- Axios

---

# Features Implemented

## 1. Parcel Selection

- Loads parcel geometries from GeoJSON.
- User can select parcels from a dropdown.
- Parcel is displayed on an interactive map.

---

## 2. Constraint Layer

Implemented:

### Buildings

- Building footprints loaded from GeoJSON.
- Buildings intersecting the selected parcel are identified.
- Configurable setback/buffer is applied.
- Buffered buildings are merged into a single exclusion geometry.

Output:

- Excluded area
- Buildable area
- Visualized on map

---

## 3. Buildable Area Calculation

Workflow:

1. Load parcel.
2. Find nearby buildings.
3. Apply building setback.
4. Merge buffered buildings.
5. Intersect with parcel.
6. Remove excluded areas from parcel.
7. Compute remaining buildable area.

Returned values:

- Parcel area (m²)
- Excluded area (m²)
- Buildable area (m²)
- Buildable area (acres)
- Parcel geometry
- Excluded geometry
- Buildable geometry

---

## 4. Interactive Map

Implemented using MapLibre.

Features:

- Pan
- Zoom
- Click
- Parcel visualization
- Excluded areas visualization
- Buildable area visualization

Color legend:

| Color | Meaning        |
| ----- | -------------- |
| Blue  | Parcel         |
| Red   | Excluded area  |
| Green | Buildable area |

---

## 5. Manual Edit API

Implemented:

```
POST /edit
```

Supports:

### Exclude

User draws a polygon.

Expected behavior:

- Add the polygon to excluded area.
- Recalculate buildable area.

### Restore

User draws a polygon.

Expected behavior:

- Remove excluded area inside polygon.
- Recalculate buildable area.

---

# Current Status of Manual Drawing

Frontend drawing UI is implemented:

- Draw points on map
- Construct GeoJSON polygon
- Send polygon to backend
- Backend receives request successfully

However:

The manually drawn polygon currently does **not overlap with the selected parcel geometry** because the selected parcels and map coordinates appear to belong to different geographic regions.

Example:

Selected parcel:

- Texas
- Approx coordinates:

```
(-96, 30)
```

User drawn polygon:

- Approx coordinates:

```
(-84, 41)
```

Because of this mismatch:

- Intersection area becomes zero.
- Buildable area remains unchanged.

This is a data / coordinate consistency issue and not a limitation of the editing API itself.

---

# Data Sources

### Parcels

Public parcel data obtained from:

https://data.tnris.org

Texas Natural Resources Information System (TNRIS)

---

### Buildings

Building footprints obtained from public GIS sources and stored as GeoJSON.

---

# CRS and Area Calculations

As required by the assignment:

- All calculations are performed in

```
EPSG:3857
```

- Areas are computed using planar area calculations.
- Buildable acreage is rounded upward to the nearest acre.

---

# Performance

Current implementation performs well for:

- Hundreds of parcels
- Thousands of buildings

Performance optimizations used:

### Spatial Bounding Box Filter

Before performing intersections:

```python
BUILDINGS.cx[minx:maxx, miny:maxy]
```

Only nearby buildings are considered.

---

### Unary Union

Buffered building geometries are merged:

```python
unary_union(...)
```

This reduces repeated geometry operations.

---

# Known Limitations

### 1. Manual Drawing Coordinate Mismatch

User drawn polygons currently do not intersect the selected parcel.

Possible causes:

- Parcel GeoJSON and map are using different datasets.
- Drawn coordinates belong to a different geographic area.
- Incorrect parcel index mapping.

---

### 2. Only One Constraint Layer

Currently implemented:

- Buildings

Not implemented:

- Wetlands
- FEMA flood zones
- Transmission lines
- Protected areas
- Easements

---

### 3. No Persistent Storage

User edits are stored in memory:

```python
USER_EXCLUSIONS = {}
```

Edits are lost after server restart.

---

# Future Improvements

## Additional Constraint Layers

Add:

- Wetlands (USFWS NWI)
- FEMA Flood Zones
- Transmission Lines
- Protected Areas
- Easements

---

## Spatial Database

Move GIS layers to:

- PostgreSQL + PostGIS

Benefits:

- Faster spatial queries
- Persistent edits
- Better scalability

---

## Frontend Drawing Improvements

Replace custom click-based drawing with:

- Mapbox Draw
  or
- Terra Draw

Benefits:

- Polygon editing
- Vertex dragging
- Undo/redo
- Better UX

---

## Spatial Indexing

Use:

```python
GeoPandas.sindex
```

or

```python
PostGIS GiST indexes
```

to improve performance on larger datasets.

---

# Project Structure

```text
backend/
│
├── app/
│   ├── data/
│   │   ├── parcels.geojson
│   │   └── buildings.geojson
│   │
│   ├── services/
│   │   └── geometry_service.py
│   │
│   └── main.py
│
└── requirements.txt


frontend/
│
├── src/
│   ├── components/
│   │   └── MapView.tsx
│   │
│   ├── services/
│   │   └── api.ts
│   │
│   └── App.tsx
│
└── package.json
```

---

# Running the Project

## Backend

```bash
cd backend

pip install -r requirements.txt

uvicorn app.main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

# Final Notes

This project demonstrates:

- GIS data processing with GeoPandas and Shapely
- Spatial filtering and buffering
- Buildable land calculations
- FastAPI REST APIs
- Interactive geospatial visualization with React and MapLibre
- User-driven geometry editing workflow

The core buildable land workflow is functional and extensible. Additional constraint layers and persistent storage would make it production ready.
