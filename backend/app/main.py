from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel

from app.services.geometry_service import (
    calculate_buildable_area,
    apply_user_edit
)

app = FastAPI(
    title="Buildable Land API"
)


# -----------------------------
# CORS
# -----------------------------

origins = [

    "http://localhost:5173",

    "http://127.0.0.1:5173"

]

app.add_middleware(

    CORSMiddleware,

    allow_origins=origins,

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"]

)


# -----------------------------
# Request Models
# -----------------------------

class EditRequest(BaseModel):

    parcel_idx: int

    polygon: dict

    mode: str


# -----------------------------
# Routes
# -----------------------------

@app.get("/")
def home():

    return {

        "message":

            "Buildable Land API is running"

    }


@app.get("/health")
def health():

    return {

        "status": "ok"

    }


@app.get("/buildable")
def get_buildable(

    parcel_idx: int = 0,

    building_setback_m: float = 10

):

    return calculate_buildable_area(

        parcel_idx,

        building_setback_m

    )


@app.post("/edit")
def edit_geometry(

    req: EditRequest

):

    print("\n------------- EDIT REQUEST -------------")

    print("Parcel:", req.parcel_idx)

    print("Mode:", req.mode)

    print("Polygon:")

    print(req.polygon)

    apply_user_edit(

        req.parcel_idx,

        req.polygon,

        req.mode

    )

    return calculate_buildable_area(

        req.parcel_idx

    )