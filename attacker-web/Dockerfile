# =============================================================================
# Attacker web = NestJS backend that serves a statically-exported Next.js (React)
# lure site plus the pre-rebind /internal/secret marker. No Next.js server runs.
# =============================================================================

# ---- build the React frontend (static export -> /out) ----
FROM node:20-alpine AS frontend
WORKDIR /frontend
COPY frontend/package.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# ---- build the NestJS backend (-> /dist) ----
FROM node:20-alpine AS backend
WORKDIR /backend
COPY backend/package.json ./
RUN npm install
COPY backend/ ./
RUN npm run build

# ---- runtime: Nest serves the exported site + the API ----
FROM node:20-alpine AS run
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
COPY backend/package.json ./
RUN npm install --omit=dev
COPY --from=backend /backend/dist ./dist
COPY --from=frontend /frontend/out ./public
EXPOSE 8080
CMD ["node", "dist/main.js"]
