# Deployment Guide

This guide explains how to deploy the Survey Analysis Dashboard using Docker.

## Prerequisites

- Docker installed on your machine
- A server or cloud provider account (see recommendations below)

## 1. Build and Test Locally

Before deploying, verify the Docker image works locally.

1.  **Build the image:**
    ```bash
    docker build -t survey-dashboard .
    ```

2.  **Run the container:**
    ```bash
    docker run -p 8080:80 survey-dashboard
    ```

3.  **Access the app:**
    Open `http://localhost:8080` in your browser.

## 2. Economical Hosting Options

Since this is a lightweight application (static frontend served by Nginx), it requires very few resources.

### Option A: Virtual Private Server (VPS) - Most Flexible & Cheapest
**Providers:** DigitalOcean ($4/mo), Hetzner (~€4/mo), Linode ($5/mo), AWS Lightsail ($3.50/mo).

1.  **Create a VPS** (Ubuntu 22.04 or 24.04 recommended).
2.  **SSH into your server.**
3.  **Install Docker:**
    ```bash
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    ```
4.  **Deploy your app:**
    You can either copy your files to the server and build there, or build locally and push to a registry (like Docker Hub).
    
    *Method: Build on Server (Simplest for beginners)*
    ```bash
    # On your local machine, copy files to server
    scp -r . root@your-server-ip:/app
    
    # On the server
    cd /app
    docker compose up -d --build
    ```

### Option B: Platform as a Service (PaaS) - Easiest Management
**Providers:** Render, Railway, Fly.io.

1.  **Render (Recommended for simplicity):**
    - Connect your GitHub repository.
    - Select "New Web Service".
    - Select "Docker" as the environment.
    - Render will automatically build and deploy your `Dockerfile`.
    - **Cost:** Starts at $7/mo for container hosting (Free tier exists for static sites, see below).

2.  **Fly.io:**
    - Install `flyctl`.
    - Run `fly launch`.
    - It detects the Dockerfile and deploys.
    - **Cost:** Free allowance for small apps, then pay-as-you-go.

## 3. Important Note on Data Persistence

Currently, this application runs entirely in the browser. 
- **Data Import:** When you import data via the "Import Data" tab, it is stored in the browser's memory for that session.
- **Persistence:** If you refresh the page, the imported data will be reset.
- **Multi-user:** Data imported by User A is NOT visible to User B.

If you need a shared database where User A uploads data and User B sees it, we would need to add a backend database (like PostgreSQL or MongoDB) and an API server.

## 4. Alternative: Static Hosting (Free)

Since your Dockerfile essentially just builds React and serves it with Nginx, you can host this for **FREE** without Docker on static hosting platforms.

**Providers:** Vercel, Netlify, GitHub Pages.

1.  **Vercel/Netlify:**
    - Connect your GitHub repo.
    - Build command: `npm run build`
    - Output directory: `dist`
    - It handles the rest (SSL, CDN, etc.) automatically.

This is often better than Docker for pure React apps as it includes a global CDN and is zero-maintenance.
