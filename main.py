from fastapi import FastAPI, HTTPException, UploadFile
from pypdf import PdfReader
import io

app = FastAPI()

ALLOWED_CONTENT_TYPES = {"application/pdf", "text/plain"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/upload")
async def upload_file(file: UploadFile):
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type '{file.content_type}'. Must be PDF or plain text.",
        )

    contents = await file.read()

    if file.content_type == "application/pdf":
        reader = PdfReader(io.BytesIO(contents))
        text = "\n".join(page.extract_text() or "" for page in reader.pages)
    else:
        text = contents.decode("utf-8")

    return {"filename": file.filename, "characters": len(text), "text": text}
