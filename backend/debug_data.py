from app.services.geometry_service import PARCELS, BUILDINGS

print("\nPARCEL BOUNDS")

print(PARCELS.total_bounds)


print("\nBUILDING BOUNDS")

print(BUILDINGS.total_bounds)


print("\nFIRST PARCEL")

print(PARCELS.iloc[0])


print("\nNUMBER OF PARCELS")

print(len(PARCELS))


print("\nNUMBER OF BUILDINGS")

print(len(BUILDINGS))