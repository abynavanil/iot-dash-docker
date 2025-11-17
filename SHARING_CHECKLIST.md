# 📋 Project Sharing Checklist

Use this checklist when sharing the project with your technical lead or team.

## ✅ Pre-Sharing Checklist

- [ ] All code is committed to version control (if using Git)
- [ ] `.gitignore` is properly configured
- [ ] Sensitive information (passwords, API keys) are not hardcoded
- [ ] Documentation is up to date
- [ ] `docker-compose.yml` is tested and working
- [ ] All Dockerfiles are present and correct

## 📦 What to Include

### ✅ Must Include
- [ ] `docker-compose.yml` - Main orchestration file
- [ ] `README.md` - Main documentation
- [ ] `QUICK_START.md` - Quick reference guide
- [ ] `iot-backend/` directory with:
  - [ ] `Dockerfile`
  - [ ] `package.json`
  - [ ] `server.js`
  - [ ] `simulator.js`
  - [ ] All source code files
- [ ] `iot-dashboard/` directory with:
  - [ ] `Dockerfile`
  - [ ] `package.json`
  - [ ] `src/` directory with all source files
  - [ ] `vite.config.js`
- [ ] All documentation files (`.md` files)

### ❌ Do NOT Include
- [ ] `node_modules/` directories (will be installed in Docker)
- [ ] `.env` files (contains sensitive data)
- [ ] `dist/` or build artifacts (will be built in Docker)
- [ ] `.git/` directory (unless sharing via Git)
- [ ] Log files (`*.log`)
- [ ] Docker volumes data

## 🚀 Sharing Methods

### Method 1: Git Repository (Recommended)
1. Push to Git repository (GitHub, GitLab, etc.)
2. Share repository URL
3. Recipient runs:
   ```bash
   git clone <repository-url>
   cd fullstack-iot
   docker-compose up --build -d
   ```

### Method 2: Zip File
1. Create zip excluding unnecessary files:
   ```bash
   zip -r fullstack-iot.zip . \
     -x "*.git*" \
     -x "*/node_modules/*" \
     -x "*/dist/*" \
     -x "*.log" \
     -x "*.env" \
     -x ".DS_Store"
   ```
2. Share the zip file
3. Recipient extracts and runs:
   ```bash
   unzip fullstack-iot.zip
   cd fullstack-iot
   docker-compose up --build -d
   ```

### Method 3: Docker Image Export (Advanced)
If sharing pre-built images:
```bash
# Save images
docker save fullstack-iot-backend fullstack-iot-dashboard > images.tar

# Share images.tar and docker-compose.yml
# Recipient loads images:
docker load < images.tar
docker-compose up -d
```

## 📝 Instructions for Recipient

Share these instructions with your technical lead:

1. **Prerequisites**: Docker and Docker Compose must be installed
2. **Extract/Clone** the project
3. **Run**: `docker-compose up --build -d`
4. **Wait** 30-60 seconds for all services to start
5. **Access**: http://localhost:3000
6. **Verify**: Check `docker-compose ps` to see all services running

## 🔍 Verification Steps

After sharing, verify the recipient can:
- [ ] Start all containers successfully
- [ ] Access the dashboard at http://localhost:3000
- [ ] See live data updating in the dashboard
- [ ] Access backend API at http://localhost:5050
- [ ] Query database if needed

## 📞 Support Information

Include in your sharing message:
- Project name: Fullstack IoT Dashboard
- Main entry point: http://localhost:3000
- Default database credentials (if needed for testing)
- Link to README.md for detailed documentation
- Your contact information for questions

## 🎯 Quick Share Command

For a quick share, use this command to create a clean package:

```bash
# Create a clean zip file
zip -r fullstack-iot-share.zip . \
  -x "*.git*" \
  -x "*/.git/*" \
  -x "*/node_modules/*" \
  -x "*/dist/*" \
  -x "*/build/*" \
  -x "*.log" \
  -x "*.env" \
  -x ".DS_Store" \
  -x "Thumbs.db" \
  -x "*/.vscode/*" \
  -x "*/.idea/*"
```

Then share `fullstack-iot-share.zip` along with `QUICK_START.md`.

