from pydantic import BaseModel, Field


class GeocodeRequest(BaseModel):
    location: str = Field(..., min_length=1, max_length=500)


class GeocodeResponse(BaseModel):
    latitude: float
    longitude: float