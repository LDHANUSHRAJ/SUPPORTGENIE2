# Use the official Node.js 20 image (or the version your app needs)
FROM node:20-slim

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (production only)
RUN npm install --omit=dev

# Copy all other source files
COPY . .

# Expose the API port
EXPOSE 8080

# Run the backend script we defined in package.json
CMD ["npm", "run", "backend:start"]
