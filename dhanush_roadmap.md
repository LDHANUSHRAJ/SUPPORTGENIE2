# Dhanush - DevOps & Infrastructure Roadmap (SupportGenie)

As the **Founder for Infrastructure & Scale**, your goal is to ensure SupportGenie handles the first 1,000 customers with rock-solid stability and zero dev-ops overhead.

## 🛠️ Infrastructure Recommendations (Free & Cheap Tiers)

To keep costs low while scaling fast, we are implementing this stack:

1.  **Frontend (Global Edge Delivery):**
    *   **Platforms:** [Vercel](https://vercel.com/) or [Cloudflare Pages](https://pages.cloudflare.com/).
    *   **Cost:** $0/mo.
    *   **Purpose:** Automatic SSL, global CDN, and CI/CD from GitHub. Use this for the `Customer Dashboard` and `Admin Portal`.

2.  **Stateless Backend APIs:**
    *   **Platforms:** [Fly.io](https://fly.io/) or [Render.com](https://render.com/).
    *   **Cost:** $0 to $10/mo.
    *   **Purpose:** Deploying the `Ingestion API` and `Chat API` as Docker containers. Scales horizontally as traffic grows.

3.  **Database (PostgreSQL + pgvector):**
    *   **Platform:** [Supabase](https://supabase.com/).
    *   **Cost:** $0 to $25/mo.
    *   **Purpose:** Managed PostgreSQL with vector support (essential for AI RAG) and built-in Authentication.

---

## 📋 Your Task List: Step-by-Step Guide

### Task 1: Supabase Project & DB Setup
**Goal:** Create a central database for all interns to connect to.

1.  **Create Project:**
    *   Sign up at [Supabase](https://supabase.com/).
    *   Create a new project named `SupportGenie`.
    *   Select a region close to your users (e.g., Mumbai or Singapore).
2.  **Enable pgvector:**
    *   Go to **Database** -> **Extensions**.
    *   Search for `vector` and toggle it **ON**. This allows us to store AI embeddings for the chat system.
3.  **Obtain Connection String:**
    *   Go to **Project Settings** -> **Database**.
    *   Find the **Connection string** section.
    *   Copy the `URI` (starts with `postgresql://`). It should look like: `postgresql://postgres:[YOUR-PASSWORD]@db.[REF].supabase.co:5432/postgres`.
4.  **Distribute to Team:**
    *   Share this `DATABASE_URL` with the 5 backend interns (Prajeet, Sandra, Deepanshu, Meedhash, and the 5th intern).
    *   Instruct them to add it to their local `.env` files.

---

### Task 2: GitHub Actions CI/CD for Fly.io
**Goal:** Automate backend deployments so every push to `main` goes live.

1.  **Install Flyctl:**
    *   Install the Fly CLI locally: `powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"`.
2.  **Initialize Fly.io Project:**
    *   Run `fly launch` in the backend project root.
    *   Follow the prompts to create a `fly.toml` file (ensure it exposes the correct port).
3.  **Get Fly API Token:**
    *   Run `fly auth token` to get your deployment token.
4.  **Configure GitHub Secrets:**
    *   Go to your GitHub repository -> **Settings** -> **Secrets and variables** -> **Actions**.
    *   Add a **New repository secret**:
        *   **Name:** `FLY_API_TOKEN`
        *   **Value:** (The token you generated).
5.  **Create Workflow File:**
    *   In your repo, create `.github/workflows/deploy.yml` with the following content:

```yaml
name: Fly Deploy
on:
  push:
    branches:
      - main
jobs:
  deploy:
    name: Deploy app
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: superfly/flyctl-actions/setup-flyctl@master
      - run: flyctl deploy --remote-only
        env:
          FLY_API_TOKEN: ${{ secrets.FLY_API_TOKEN }}
```

---

## 🎯 Success Criteria
- [ ] Interns can query the Supabase DB from their local machines.
- [ ] Pushing to `main` triggers a GitHub Action that successfully updates the Fly.io deployment.
