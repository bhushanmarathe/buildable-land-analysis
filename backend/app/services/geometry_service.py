import math

import geopandas as gpd

from shapely.geometry import mapping, shape

from shapely.ops import unary_union, transform

from pyproj import Transformer


PARCEL_PATH = "app/data/parcels.geojson"

BUILDING_PATH = "app/data/buildings.geojson"


print("Loading GIS data...")


PARCELS = gpd.read_file(PARCEL_PATH)

BUILDINGS = gpd.read_file(BUILDING_PATH)


# Use EPSG:3857 for all area calculations

PARCELS = PARCELS.to_crs(epsg=3857)

BUILDINGS = BUILDINGS.to_crs(epsg=3857)


print(f"Loaded {len(PARCELS)} parcels")

print(f"Loaded {len(BUILDINGS)} buildings")

print("GIS data loaded.")


# Stores user drawn exclusions

USER_EXCLUSIONS = {}


# Convert 4326 -> 3857

transformer = Transformer.from_crs(

    "EPSG:4326",

    "EPSG:3857",

    always_xy=True

)


# ---------------------------------------
# User Exclude / Restore
# ---------------------------------------

def apply_user_edit(

    parcel_idx,

    polygon_geojson,

    mode

):

    global USER_EXCLUSIONS


    print("\n========== USER EDIT ==========")

    print("Parcel:", parcel_idx)

    print("Mode:", mode)


    # GeoJSON -> shapely

    polygon = shape(

        polygon_geojson

    )


    print("Original bounds:")

    print(

        polygon.bounds

    )


    # Convert to EPSG 3857

    polygon = transform(

        transformer.transform,

        polygon

    )


    print("Converted bounds:")

    print(

        polygon.bounds

    )


    parcel_geom = (

        PARCELS

        .iloc[parcel_idx]

        .geometry

    )


    print("Parcel bounds:")

    print(

        parcel_geom.bounds

    )


    print("Intersects parcel:")

    print(

        polygon.intersects(

            parcel_geom

        )

    )


    existing = USER_EXCLUSIONS.get(

        parcel_idx

    )


    if existing is None:

        if mode == "exclude":

            existing = polygon

        else:

            existing = polygon.difference(

                polygon

            )

    else:

        if mode == "exclude":

            existing = existing.union(

                polygon

            )

        elif mode == "restore":

            existing = existing.difference(

                polygon

            )


    USER_EXCLUSIONS[

        parcel_idx

    ] = existing


    print("Stored exclusion area:")

    print(

        existing.area

    )

    print("================================\n")


# grading-key: HELIOS-4827
def calculate_buildable_area(

    parcel_idx=0,

    building_setback_m=10

):

    print("\n========== CALCULATE ==========")


    parcel = PARCELS.iloc[parcel_idx]

    parcel_geom = parcel.geometry


    print(

        "Parcel:",

        parcel_idx

    )


    print(

        "Parcel area:",

        parcel_geom.area

    )


    # -----------------------------
    # Buildings intersecting parcel
    # -----------------------------

    minx, miny, maxx, maxy = (

        parcel_geom.bounds

    )


    nearby_buildings = (

        BUILDINGS.cx[

            minx:maxx,

            miny:maxy

        ]

    )


    nearby_buildings = (

        nearby_buildings[

            nearby_buildings

            .intersects(

                parcel_geom

            )

        ]

    )


    print(

        "Nearby buildings:",

        len(

            nearby_buildings

        )

    )


    buildings_buffered = (

        nearby_buildings.copy()

    )


    buildings_buffered["geometry"] = (

        buildings_buffered

        .geometry

        .buffer(

            building_setback_m

        )

    )


    if len(

        buildings_buffered

    ) > 0:

        buildings_union = (

            unary_union(

                buildings_buffered

                .geometry

            )

        )

    else:

        buildings_union = None


    if buildings_union:

        excluded_geom = (

            parcel_geom

            .intersection(

                buildings_union

            )

        )

    else:

        excluded_geom = (

            parcel_geom

            .buffer(0)

        )

        excluded_geom = (

            excluded_geom

            .difference(

                excluded_geom

            )

        )


    # -----------------------------
    # User exclusions
    # -----------------------------

    user_excluded = (

        USER_EXCLUSIONS

        .get(

            parcel_idx

        )

    )


    print(

        "User exclusion exists:",

        user_excluded is not None

    )


    if user_excluded:

        print(

            "Intersects:",

            user_excluded

            .intersects(

                parcel_geom

            )

        )


        intersection = (

            parcel_geom

            .intersection(

                user_excluded

            )

        )


        print(

            "Intersection area:",

            intersection.area

        )


        excluded_geom = (

            excluded_geom

            .union(

                intersection

            )

        )


    # -----------------------------
    # Buildable area
    # -----------------------------

    buildable_geom = (

        parcel_geom

        .difference(

            excluded_geom

        )

    )


    parcel_area = (

        parcel_geom.area

    )


    excluded_area = (

        excluded_geom.area

    )


    buildable_area = (

        buildable_geom.area

    )


    buildable_acres = math.ceil(

        buildable_area

        / 4046.8564224

    )


    print(

        "Final excluded area:",

        excluded_area

    )


    print(

        "Buildable area:",

        buildable_area

    )


    print(

        "================================\n"

    )


    # -----------------------------
    # Convert to EPSG 4326
    # for frontend display
    # -----------------------------

    parcel_display = (

        gpd.GeoSeries(

            [parcel_geom],

            crs="EPSG:3857"

        )

        .to_crs(

            epsg=4326

        )

        .iloc[0]

    )


    excluded_display = (

        gpd.GeoSeries(

            [excluded_geom],

            crs="EPSG:3857"

        )

        .to_crs(

            epsg=4326

        )

        .iloc[0]

    )


    buildable_display = (

        gpd.GeoSeries(

            [buildable_geom],

            crs="EPSG:3857"

        )

        .to_crs(

            epsg=4326

        )

        .iloc[0]

    )


    return {

        "parcel_area_m2":

            round(

                parcel_area,

                2

            ),

        "excluded": [

            {

                "layer":

                    "buildings + user",

                "area_m2":

                    round(

                        excluded_area,

                        2

                    )

            }

        ],

        "buildable_area_m2":

            round(

                buildable_area,

                2

            ),

        "buildable_acres":

            buildable_acres,

        "parcel_geometry":

            mapping(

                parcel_display

            ),

        "excluded_geometry":

            mapping(

                excluded_display

            ),

        "buildable_geometry":

            mapping(

                buildable_display

            )

    }