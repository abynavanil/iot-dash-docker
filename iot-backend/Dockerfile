# Use Node.js to run your backend directly
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy dependency files first
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy all backend source files
COPY . .

# Expose backend ports
EXPOSE 5000 8080

# Start the server
CMD ["npm", "start"]
