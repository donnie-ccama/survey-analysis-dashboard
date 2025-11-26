# Deploying to Vercel

Vercel is an excellent choice for hosting React/Vite applications. It is free for hobby/personal use and requires zero server management.

## Prerequisites
1. A [GitHub account](https://github.com).
2. Your project pushed to a GitHub repository.

## Step-by-Step Deployment

1.  **Sign Up / Log In:**
    *   Go to [vercel.com](https://vercel.com).
    *   Sign up using your **GitHub** account.

2.  **Import Project:**
    *   On your Vercel dashboard, click **"Add New..."** -> **"Project"**.
    *   You will see a list of your GitHub repositories. Find `survey-analysis-dashboard` and click **"Import"**.

3.  **Configure Project:**
    *   **Framework Preset:** Vercel should automatically detect **"Vite"**.
    *   **Root Directory:** `./` (default).
    *   **Build Command:** `npm run build` (default).
    *   **Output Directory:** `dist` (default).
    *   *Note: If these aren't auto-filled, enter them manually.*

4.  **Deploy:**
    *   Click **"Deploy"**.
    *   Vercel will clone your repo, install dependencies, build the app, and assign a domain (e.g., `survey-dashboard.vercel.app`).

5.  **Done!**
    *   Your app is now live. Any time you push code to your `main` branch on GitHub, Vercel will automatically redeploy the new version.

## Troubleshooting

### "404 Not Found" on Refresh
Since this is a Single Page Application (SPA), refreshing a page like `/trends` might cause a 404 error because the server looks for a file named `trends.html` that doesn't exist.

**Fix:**
Create a file named `vercel.json` in your project root with this content:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

This tells Vercel to send all requests to `index.html` so React Router can handle them.
