from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import requests
import uuid

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

active_trips = []

# -------------------------------
# Geocode
# -------------------------------
def geocode(place: str):
    url = "https://nominatim.openstreetmap.org/search"
    params = {
        "q": place,
        "format": "json",
        "limit": 1,
    }
    res = requests.get(url, params=params, headers={"User-Agent": "fleet-app"}).json()
    if not res:
        raise HTTPException(status_code=404, detail=f"Place not found: {place}")

    return {
        "name": place,
        "lat": float(res[0]["lat"]),
        "lng": float(res[0]["lon"]),
    }

# -------------------------------
# Routing
# -------------------------------
def get_route(start, end):
    url = (
        f"http://router.project-osrm.org/route/v1/driving/"
        f"{start['lng']},{start['lat']};{end['lng']},{end['lat']}"
        "?overview=full&geometries=geojson"
    )

    res = requests.get(url).json()

    if "routes" not in res or len(res["routes"]) == 0:
        raise HTTPException(status_code=500, detail="Routing failed")

    route = res["routes"][0]
    coords = route["geometry"]["coordinates"]
    polyline = [[lat, lng] for lng, lat in coords]

    return {
        "route": polyline,
        "distance_km": route["distance"] / 1000,
        "eta_min": route["duration"] / 60,
    }

# -------------------------------
# Driver starts journey
# -------------------------------
@app.get("/route")
def route(start: str, end: str):
    start_loc = geocode(start)
    end_loc = geocode(end)

    route_data = get_route(start_loc, end_loc)

    trip = {
        "trip_id": str(uuid.uuid4()),
        "start": start_loc,
        "end": end_loc,
        **route_data,
    }

    active_trips.append(trip)

    return trip

# -------------------------------
# Fleet View
# -------------------------------
@app.get("/fleet/active")
def fleet_active():
    return {"active_trips": active_trips}
