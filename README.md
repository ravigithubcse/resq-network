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

## What I Learned

- Implemented **horizontal WebSocket scaling** using Redis adapters
- Designed **PostGIS geospatial indexes** for sub-50ms radius queries
- Built **progressive web app offline synchronization** with Service Workers
- Created **microservice communication patterns** between Node.js and Python
- Implemented **JWT authentication** with access/refresh token rotation

---
Built with ❤️ for communities that help each other.
