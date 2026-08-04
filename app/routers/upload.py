import os
import uuid
from fastapi import status, HTTPException, Depends, APIRouter, UploadFile, File, Query
from fastapi.responses import FileResponse
from PIL import Image

from .. import oauth2
from ..config import settings

router = APIRouter(
    prefix="/uploads",
    tags=['Uploads']
)

ALLOWED_TYPES = {
    "image/jpeg", "image/png", "image/gif", "image/webp",
    "video/mp4", "video/webm", "video/quicktime", "video/x-msvideo",
    "application/pdf",
    "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/csv",
    "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}

# Size of each block streamed from the request to disk.
CHUNK_SIZE = 1024 * 1024


@router.post("/", status_code=status.HTTP_201_CREATED)
async def upload_file(
    file: UploadFile = File(...),
    current_user=Depends(oauth2.get_current_user),
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type '{file.content_type}' not allowed. Supported: images, videos, PDF, Excel, CSV, Word",
        )

    is_image = file.content_type and file.content_type.startswith("image/")

    os.makedirs(settings.upload_dir, exist_ok=True)

    ext = file.filename.split(".")[-1] if file.filename and "." in file.filename else "jpg"
    filename = f"{uuid.uuid4()}.{ext}"
    filepath = os.path.join(settings.upload_dir, filename)

    # Uploads are unlimited in size, so the file is copied to disk one chunk at a
    # time. Reading it whole would hold the entire upload in memory and a single
    # large file could exhaust the container.
    with open(filepath, "wb") as f:
        while chunk := await file.read(CHUNK_SIZE):
            f.write(chunk)

    # Generate thumbnail (images only)
    thumbnail = None
    if is_image:
        try:
            img = Image.open(filepath)
            img.thumbnail((300, 300))
            thumb_filename = f"thumb_{filename}"
            thumb_path = os.path.join(settings.upload_dir, thumb_filename)
            img.save(thumb_path)
            thumbnail = f"/uploads/{thumb_filename}"
        except Exception:
            pass

    return {
        "url": f"/uploads/{filename}",
        "thumbnail": thumbnail,
        "original_name": file.filename,
    }


@router.get("/download/{filename}")
async def download_file(filename: str, name: str = Query(None)):
    filepath = os.path.join(settings.upload_dir, filename)
    if not os.path.isfile(filepath):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")
    download_name = name if name else filename
    return FileResponse(filepath, filename=download_name, media_type="application/octet-stream")
