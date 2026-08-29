from pydantic import BaseModel, HttpUrl


class UploadResponse(BaseModel):
    url: HttpUrl
    filename: str
    size: int
    mime_type: str