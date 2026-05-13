from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
router = APIRouter()
class CandidateResource(BaseModel):
    id: str
    description: str
    category: str
    location: List[float]
    reputation_score: float
class MatchRequest(BaseModel):
    need_id: str
    need_text: str
    need_category: str
    need_location: List[float]
    candidate_resources: List[CandidateResource]
class MatchResult(BaseModel):
    resource_id: str
    match_score: float
    distance_km: float
    rationale: str
class MatchResponse(BaseModel):
    matches: List[MatchResult]
    need_id: str
def haversine_distance(lat1, lon1, lat2, lon2):
    R = 6371.0
    lat1, lon1, lat2, lon2 = map(np.radians, [lat1, lon1, lat2, lon2])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = np.sin(dlat/2)**2 + np.cos(lat1) * np.cos(lat2) * np.sin(dlon/2)**2
    return 2 * R * np.arcsin(np.sqrt(a))
@router.post("/", response_model=MatchResponse)
async def calculate_match(request: MatchRequest):
    if not request.candidate_resources:
        return MatchResponse(matches=[], need_id=request.need_id)
    vectorizer = TfidfVectorizer(stop_words='english', max_features=100, min_df=1)
    texts = [request.need_text] + [r.description for r in request.candidate_resources]
    try:
        tfidf_matrix = vectorizer.fit_transform(texts)
        similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()
    except Exception:
        similarities = np.ones(len(request.candidate_resources)) * 0.5
    matches = []
    need_lat, need_lon = request.need_location
    for idx, resource in enumerate(request.candidate_resources):
        res_lat, res_lon = resource.location
        distance = haversine_distance(need_lat, need_lon, res_lat, res_lon)
        geo_score = np.exp(-distance / 5.0)
        rep_score = min(resource.reputation_score / 5.0, 1.0) if resource.reputation_score else 0.5
        cat_bonus = 1.0 if resource.category == request.need_category else 0.3
        composite = 0.30 * similarities[idx] + 0.35 * geo_score + 0.15 * rep_score + 0.20 * cat_bonus
        matches.append(MatchResult(
            resource_id=resource.id,
            match_score=round(float(composite), 4),
            distance_km=round(distance, 2),
            rationale="AI match based on relevance, proximity, and reputation"
        ))
    matches.sort(key=lambda x: x.match_score, reverse=True)
    return MatchResponse(matches=matches[:5], need_id=request.need_id)
