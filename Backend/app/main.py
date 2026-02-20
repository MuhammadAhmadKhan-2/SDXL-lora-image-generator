from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel
import asyncio
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.concurrency import run_in_threadpool

from app.model import pipe
from app.generate import generate_image

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.options("/generate")
async def options_generate():
    return Response(status_code=200)

lock = asyncio.Lock()

@app.get("/")
async def root():
    return {"status": "Backend is running"}

class PromptRequest(BaseModel):
    prompt: str

@app.post("/generate")
async def generate(req: PromptRequest):
    try:
        async with lock:
            img = await run_in_threadpool(generate_image, pipe, req.prompt)
        return {"image": img}
    except Exception as e:
        print(f"Error generating image: {e}")
        return JSONResponse(status_code=500, content={"error": str(e)})
