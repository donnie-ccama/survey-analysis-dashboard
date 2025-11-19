# 🐳 Docker Quick Start Guide

## Prerequisites

1. Install Docker Desktop: https://www.docker.com/products/docker-desktop/
2. Verify installation:
   ```bash
   docker --version
   docker-compose --version
   ```

---

## 🚀 Getting Started (3 Simple Steps)

### Step 1: Navigate to Project
```bash
cd sjca-survey-app
```

### Step 2: Build and Run
```bash
docker-compose up -d
```

### Step 3: Open Browser
Visit: **http://localhost:8080**

That's it! Your app is running. 🎉

---

## 📝 Common Commands

### Starting the App
```bash
# Start in background (detached mode)
docker-compose up -d

# Start and view logs
docker-compose up

# Start development mode
docker-compose --profile dev up
```

### Stopping the App
```bash
# Stop containers
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Viewing Logs
```bash
# View all logs
docker-compose logs

# Follow logs in real-time
docker-compose logs -f

# View specific service logs
docker-compose logs sjca-survey-app
```

### Rebuilding After Changes
```bash
# Rebuild and restart
docker-compose up -d --build

# Force rebuild (no cache)
docker-compose build --no-cache
docker-compose up -d
```

### Managing Containers
```bash
# List running containers
docker ps

# List all containers
docker ps -a

# Stop a specific container
docker stop sjca-survey-app

# Remove a container
docker rm sjca-survey-app

# Remove all stopped containers
docker container prune
```

---

## 🔧 Troubleshooting

### Port Already in Use
**Error**: "Bind for 0.0.0.0:8080 failed: port is already allocated"

**Solution 1**: Change the port in `docker-compose.yml`
```yaml
ports:
  - "8081:80"  # Changed from 8080 to 8081
```

**Solution 2**: Stop the conflicting service
```bash
# On Linux/Mac
sudo lsof -i :8080
kill -9 <PID>

# On Windows
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

### Cannot Connect to Docker Daemon
**Error**: "Cannot connect to the Docker daemon..."

**Solution**: Start Docker Desktop application

### Permission Denied
**Error**: "Got permission denied while trying to connect..."

**Solution**:
```bash
# Linux/Mac - add user to docker group
sudo usermod -aG docker $USER
# Then log out and back in

# Or use sudo
sudo docker-compose up -d
```

### Build Fails
**Error**: "npm install" or build errors

**Solution**:
```bash
# Clear Docker cache
docker system prune -a

# Rebuild from scratch
docker-compose build --no-cache
```

### App Not Loading
**Checklist**:
1. Is Docker running? Check Docker Desktop
2. Is the container running? `docker ps`
3. Check logs: `docker-compose logs -f`
4. Try a different browser
5. Clear browser cache (Ctrl+Shift+R / Cmd+Shift+R)

---

## 🎛️ Configuration

### Change Port
Edit `docker-compose.yml`:
```yaml
services:
  sjca-survey-app:
    ports:
      - "YOUR_PORT:80"  # Change YOUR_PORT
```

### Enable Development Mode
```bash
docker-compose --profile dev up
```
Access at: http://localhost:5173

### View Inside Container
```bash
# Access container shell
docker exec -it sjca-survey-app sh

# View nginx logs
docker exec sjca-survey-app cat /var/log/nginx/access.log
```

---

## 📊 Monitoring

### Check Container Status
```bash
# Quick status
docker-compose ps

# Detailed info
docker inspect sjca-survey-app
```

### Monitor Resources
```bash
# Real-time stats
docker stats

# Specific container
docker stats sjca-survey-app
```

### Health Check
```bash
# Test if app is responding
curl http://localhost:8080
```

---

## 🧹 Cleanup

### Remove Everything
```bash
# Stop and remove containers
docker-compose down

# Remove all images
docker rmi sjca-survey-app

# Remove all unused data
docker system prune -a --volumes
```

### Selective Cleanup
```bash
# Remove stopped containers
docker container prune

# Remove unused images
docker image prune

# Remove unused volumes
docker volume prune
```

---

## 🌐 Deployment to Production

### Build Production Image
```bash
docker build -t sjca-survey-app:1.0.0 .
```

### Tag for Registry
```bash
# Docker Hub
docker tag sjca-survey-app:1.0.0 username/sjca-survey-app:1.0.0

# AWS ECR
docker tag sjca-survey-app:1.0.0 AWS_ACCOUNT.dkr.ecr.REGION.amazonaws.com/sjca-survey-app:1.0.0

# Google Container Registry
docker tag sjca-survey-app:1.0.0 gcr.io/PROJECT_ID/sjca-survey-app:1.0.0
```

### Push to Registry
```bash
# Docker Hub
docker push username/sjca-survey-app:1.0.0

# AWS ECR (after login)
docker push AWS_ACCOUNT.dkr.ecr.REGION.amazonaws.com/sjca-survey-app:1.0.0

# GCR (after authentication)
docker push gcr.io/PROJECT_ID/sjca-survey-app:1.0.0
```

---

## 🔗 Useful Links

- **Docker Documentation**: https://docs.docker.com
- **Docker Compose Reference**: https://docs.docker.com/compose/
- **Docker Hub**: https://hub.docker.com
- **Best Practices**: https://docs.docker.com/develop/dev-best-practices/

---

## 💡 Tips

1. **Use .dockerignore**: Already configured to exclude node_modules
2. **Layer Caching**: Docker caches layers - put changing content last
3. **Multi-stage Builds**: Already implemented for smaller images
4. **Health Checks**: Add if deploying to production
5. **Resource Limits**: Configure in docker-compose.yml if needed

---

## 📞 Need Help?

1. Check logs: `docker-compose logs -f`
2. Read error messages carefully
3. Google the specific error
4. Check Docker documentation
5. Ask in team chat with error details

---

**Happy Dockering! 🐳**
