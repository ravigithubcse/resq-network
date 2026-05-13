from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import matching
app = FastAPI(title="ResQ ML Service", description="AI-powered resource matching")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.include_router(matching.router, prefix="/match", tags=["matching"])
@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "resq-ml"}
