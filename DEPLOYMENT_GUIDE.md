# TripWise Deployment Guide

This guide provides step-by-step instructions for deploying your TripWise application with separate frontend and backend containers.

## Prerequisites

- Docker and Docker Compose installed
- Your backend repository/image ready
- Domain name (optional, for production)
- SSL certificates (optional, for HTTPS)

---

## Deployment Options

### Option 1: Railway.app (Recommended - Easiest)

**Why Railway?**

- ✅ Free $5/month credit
- ✅ Automatic HTTPS
- ✅ GitHub/GitLab integration
- ✅ Easy database setup
- ✅ Environment variable management

**Steps:**

1. **Sign up at Railway.app**

   ```
   Visit: https://railway.app
   Sign up with GitHub or GitLab
   ```

2. **Deploy Backend**

   - Click "New Project" → "Deploy from Git"
   - Choose GitLab and authorize Railway to access your repositories
   - Select your backend repository
   - Railway auto-detects Dockerfile
   - Add environment variables:
     - `DATABASE_URL`
     - `JWT_SECRET`
     - `CORS_ALLOWED_ORIGINS` (will be your frontend URL)
   - Click "Deploy"
   - Note the backend URL: `https://your-backend.up.railway.app`

3. **Deploy Database**

   - In same project, click "New" → "Database" → "PostgreSQL"
   - Railway automatically provides `DATABASE_URL`
   - Connect to backend service

4. **Deploy Frontend**

   - Click "New" → "Git Repo"
   - Select this repository from GitLab
   - Add environment variable:
     - `REACT_APP_API_URL=https://your-backend.up.railway.app`
   - Deploy

5. **Update Backend CORS**
   - Go to backend service settings
   - Update `CORS_ALLOWED_ORIGINS` with frontend URL
   - Redeploy backend

**Cost:** Free tier ($5 credit/month) - enough for development/small apps

---

### Option 2: AWS EC2 (More Control)

**Steps:**

1. **Launch EC2 Instance**

   - Go to AWS Console → EC2
   - Launch Ubuntu 22.04 LTS instance
   - Instance type: t2.small or t2.micro (free tier)
   - Configure security group:
     - Port 22 (SSH)
     - Port 80 (HTTP)
     - Port 443 (HTTPS)
     - Port 8080 (Backend - temporary)

2. **Connect to Server**

   ```powershell
   ssh -i "your-key.pem" ubuntu@your-ec2-ip
   ```

3. **Install Docker**

   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y

   # Install Docker
   sudo apt install -y docker.io docker-compose

   # Start Docker
   sudo systemctl start docker
   sudo systemctl enable docker

   # Add user to docker group
   sudo usermod -aG docker ubuntu

   # Logout and login again for group changes to take effect
   exit
   ```

4. **Clone and Setup Application**

   ```bash
   # Reconnect to server
   ssh -i "your-key.pem" ubuntu@your-ec2-ip

   # Clone frontend repository
   git clone https://github.com/yourusername/s3-tripwise.git
   cd s3-tripwise

   # Create .env file
   cp .env.production .env
   nano .env
   # Update with your values
   ```

5. **Build and Deploy**

   ```bash
   # Build backend image (if you have backend code locally)
   # Or pull from Docker Hub: docker pull yourusername/tripwise-backend

   # Start all services
   docker-compose up -d

   # Check status
   docker-compose ps

   # View logs
   docker-compose logs -f
   ```

6. **Setup Domain and SSL (Optional)**

   ```bash
   # Install Certbot
   sudo apt install -y certbot

   # Stop nginx temporarily
   docker-compose stop nginx

   # Get SSL certificate
   sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com

   # Copy certificates
   sudo mkdir -p ssl
   sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem ssl/
   sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem ssl/

   # Update nginx.conf with your domain
   nano nginx.conf

   # Start nginx
   docker-compose --profile production up -d
   ```

**Cost:** ~$5-10/month for t2.small instance

---

### Option 3: Render (Backend) + Vercel (Frontend)

**Backend on Render:**

1. **Sign up at Render.com**

   - Visit: https://render.com
   - Sign up with GitHub or GitLab

2. **Deploy Backend**

   - Click "New +" → "Web Service"
   - Connect GitLab and select your backend repository
   - Settings:
     - Environment: Docker
     - Instance Type: Free or Starter
   - Add environment variables
   - Deploy
   - Note backend URL: `https://your-backend.onrender.com`

3. **Setup Database**
   - Click "New +" → "PostgreSQL"
   - Note the connection string
   - Add to backend environment variables

**Frontend on Vercel:**

1. **Sign up at Vercel.com**

   - Visit: https://vercel.com
   - Sign up with GitHub, GitLab, or Bitbucket

2. **Import Project**
   - Click "Add New" → "Project"
   - Choose GitLab and authorize Vercel
   - Select your repository
   - Framework: Create React App
   - Build settings:
     - Build Command: `npm run build`
     - Output Directory: `build`
   - Environment Variables:
     - `REACT_APP_API_URL=https://your-backend.onrender.com`
   - Deploy

**Cost:**

- Render: Free tier available (sleeps after inactivity)
- Vercel: Free for personal projects

---

### Option 4: Docker Hub + VPS (Any Provider)

**Steps:**

1. **Build and Push Images to Docker Hub**

   ```powershell
   # Login to Docker Hub
   docker login

   # Build backend image (from backend repo)
   docker build -t yourusername/tripwise-backend:latest .
   docker push yourusername/tripwise-backend:latest

   # Build frontend image
   docker build -f Dockerfile.frontend -t yourusername/tripwise-frontend:latest .
   docker push yourusername/tripwise-frontend:latest
   ```

2. **Setup VPS (DigitalOcean, Linode, Vultr, etc.)**

   - Create droplet/instance with Ubuntu
   - Install Docker and Docker Compose
   - Configure firewall

3. **Deploy on VPS**

   ```bash
   # On your VPS
   mkdir tripwise && cd tripwise

   # Create docker-compose.yml
   nano docker-compose.yml
   # Copy the content from your docker-compose.yml

   # Create .env file
   nano .env
   # Add your environment variables

   # Update docker-compose.yml to use your Docker Hub images
   # Replace image: tripwise-backend:latest
   # With: image: yourusername/tripwise-backend:latest

   # Pull and start
   docker-compose pull
   docker-compose up -d
   ```

**Cost:** $5-12/month depending on provider

---

## Quick Start Commands

### Development (Local)

```powershell
# Start all services locally
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production (With Nginx)

```powershell
# Start with production profile (includes nginx)
docker-compose --profile production up -d

# Update services
docker-compose pull
docker-compose up -d

# Backup database
docker exec tripwise-db pg_dump -U postgres tripwise > backup.sql
```

### Monitoring

```powershell
# Check service health
docker-compose ps

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Restart a service
docker-compose restart backend
```

---

## Environment Variables Setup

**Critical Variables to Set:**

1. **Database:**

   - `DATABASE_PASSWORD` - Strong password for PostgreSQL
   - `DATABASE_URL` - Connection string

2. **Security:**

   - `JWT_SECRET` - Random 256-bit key for JWT tokens
   - Generate with: `openssl rand -base64 32`

3. **URLs:**

   - `BACKEND_URL` - Your backend API URL
   - `FRONTEND_URL` - Your frontend URL
   - `CORS_ALLOWED_ORIGINS` - Frontend URL for CORS

4. **Ports:**
   - Change if default ports conflict:
     - `BACKEND_PORT`
     - `FRONTEND_PORT`
     - `DB_PORT`

---

## Troubleshooting

### Container won't start

```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend

# Check if ports are in use
netstat -an | findstr ":8080"
netstat -an | findstr ":3000"
```

### Database connection issues

```bash
# Check database is running
docker-compose ps db

# Check database logs
docker-compose logs db

# Test connection
docker exec -it tripwise-db psql -U postgres -d tripwise
```

### CORS errors

- Ensure `CORS_ALLOWED_ORIGINS` in backend includes frontend URL
- Check frontend is using correct `REACT_APP_API_URL`
- Clear browser cache

### Frontend can't reach backend

- Check `REACT_APP_API_URL` environment variable
- Ensure backend is accessible at that URL
- Check network configuration in docker-compose

---

## Recommended: Railway.app Deployment

For the quickest and easiest deployment:

1. Push backend to GitLab repository
2. Push frontend to GitLab repository (this one)
3. Go to Railway.app and sign in with GitLab
4. Authorize Railway to access your GitLab repositories
5. Deploy backend service from GitLab
6. Add PostgreSQL database
7. Deploy frontend service with backend URL
8. Done! ✅

Your app will be live at:

- Frontend: `https://your-app.up.railway.app`
- Backend: `https://your-backend.up.railway.app`

---

## Next Steps

1. ✅ Choose deployment platform
2. ✅ Set up environment variables
3. ✅ Deploy backend + database
4. ✅ Deploy frontend with backend URL
5. ✅ Configure custom domain (optional)
6. ✅ Set up SSL/HTTPS
7. ✅ Set up monitoring and backups

Need help? Check the platform-specific documentation or ask for assistance!
