# ResQ Network — Real-time Mutual Aid Intelligence Platform

> **A production-grade, real-time platform for coordinating community resources during crises.**

## Key Innovations

1. **Geographic Grid Clustering**: WebSocket rooms by grid cell for real-time updates at scale
2. **AI Resource Matching**: Python microservice using TF-IDF + geospatial decay + reputation scoring
3. **Offline-First PWA**: Service workers with Background Sync queue submissions when connectivity fails
4. **Blockchain-Lite Verification**: SHA-256 hashes of resource images + timestamps for anti-fraud

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, TypeScript, Vite, Mapbox GL, Tailwind CSS, Zustand |
| **Backend** | Node.js, Express, Socket.io, PostgreSQL + PostGIS, Redis |
| **AI/ML** | Python, FastAPI, scikit-learn, TF-IDF |
| **DevOps** | Docker, Docker Compose, GitHub Actions |


## 🏗️ Architecture

```mermaid
flowchart TB
    Client["🌐 React 18 + TypeScript\nMapbox GL · Tailwind · Zustand · PWA (Offline-First)"]

    subgraph BE["🟢 Node.js / Express Backend"]
        B1["🔐 JWT Auth\nAccess + Refresh Tokens"]
        B2["🔌 Socket.io\nGeographic Grid Rooms"]
        B3["📋 REST API\n(Resources · Users)"]
    end

    subgraph ML["🐍 AI / ML Microservice"]
        M1["FastAPI · scikit-learn"]
        M2["TF-IDF\nResource Matching"]
        M3["🌍 Geospatial Decay\nReputation Scoring"]
    end

    subgraph DATA["🗄️ Data Layer"]
        D1["🐘 PostgreSQL 16\n+ PostGIS (Geo Index)"]
        D2["⚡ Redis 7\nSocket.io Adapter · Sessions"]
    end

    Client <-->|HTTPS / WSS| BE
    BE <--> ML
    B1 <--> D2
    B2 <-->|Redis Adapter| D2
    B3 <--> D1
    M1 --> M2 & M3

    classDef client fill:#0d47a1,stroke:#42a5f5,color:#e3f2fd
    classDef be fill:#1b5e20,stroke:#66bb6a,color:#e8f5e9
    classDef ml fill:#4a148c,stroke:#ba68c8,color:#f3e5f5
    classDef data fill:#3e2723,stroke:#ff8a65,color:#fbe9e7
    class Client client
    class B1,B2,B3 be
    class M1,M2,M3 ml
    class D1,D2 data
```

**Request Flow:**
1. **React 18 PWA** renders interactive Mapbox GL maps with offline-first Service Workers and Background Sync
2. Requests are secured by **JWT auth** with access/refresh token rotation stored in Redis
3. **Socket.io** assigns WebSocket clients to geographic grid rooms — only nearby users receive updates
4. **Redis Adapter** scales Socket.io horizontally across multiple Node.js instances
5. **PostGIS** enables sub-50ms radius queries using spatial indexes on resource coordinates
6. **AI Microservice** (FastAPI) scores resource matches using TF-IDF similarity + geospatial decay + reputation
7. **Blockchain-lite verification** hashes resource images + timestamps (SHA-256) for anti-fraud validation
8. Offline submissions queue in the PWA's Background Sync and replay automatically when connectivity returns

---

## What I Learned

- Implemented **horizontal WebSocket scaling** using Redis adapters
- Designed **PostGIS geospatial indexes** for sub-50ms radius queries
- Built **progressive web app offline synchronization** with Service Workers
- Created **microservice communication patterns** between Node.js and Python
- Implemented **JWT authentication** with access/refresh token rotation

---
Built with ❤️ for communities that help each other.
