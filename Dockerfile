# Use Node.js Alpine base image
FROM node:20.12.0-alpine3.19

# Set working directory
WORKDIR /usr/src/app

# Copy only necessary files for installing dependencies (better caching)
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/
COPY backend/package.json backend/
COPY common/package.json common/

# Install dependencies with deterministic behavior
RUN npm ci

# Copy the rest of the frontend code
COPY frontend frontend/
COPY common common/

# Build the frontend (TypeScript + Vite)
ARG VITE_BACKEND_URL
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL
RUN npm run build -w frontend

# Expose the preview port (adjust as per Vite config)
EXPOSE 4173

# Start the Vite preview server
CMD ["npm", "run", "preview", "-w", "frontend", "--", "--host"]

