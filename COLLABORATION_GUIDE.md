# Adding a Collaborator to Antigravity Project

## 🎯 Quick Setup Guide

This guide will help you add a collaborator to your ESP32 ML Inference Dashboard project.

---

## Step 1: Initialize Git Repository

Open terminal in the project directory and run:

```bash
cd d:\Harish\Desktop\IMPULSE\ANTIGRAVITY\esp32-websocket-app
git init
git add .
git commit -m "Initial commit: ESP32 ML Inference Dashboard"
```

---

## Step 2: Create GitHub Repository

### Option A: Using GitHub Website

1. Go to [GitHub](https://github.com) and log in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Fill in the details:
   - **Repository name**: `antigravity-esp32-dashboard` (or your preferred name)
   - **Description**: "Real-time ML inference dashboard for ESP32 with MPU6050 sensor"
   - **Visibility**: Choose **Private** or **Public**
   - ⚠️ **DO NOT** check "Initialize with README" (you already have one)
4. Click **"Create repository"**

### Option B: Using GitHub CLI (if installed)

```bash
gh repo create antigravity-esp32-dashboard --private --source=. --remote=origin
```

---

## Step 3: Push Your Code to GitHub

After creating the repository, GitHub will show you commands. Run these:

```bash
git remote add origin https://github.com/YOUR_USERNAME/antigravity-esp32-dashboard.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

---

## Step 4: Add Your Collaborator

### Method 1: Through GitHub Website

1. Go to your repository on GitHub
2. Click **"Settings"** tab
3. Click **"Collaborators"** in the left sidebar
4. Click **"Add people"** button
5. Enter your collaborator's GitHub username or email
6. Select the appropriate permission level:
   - **Read**: Can view and clone the repository
   - **Write**: Can push to the repository
   - **Admin**: Full access including settings
7. Click **"Add [username] to this repository"**

Your collaborator will receive an email invitation to accept.

### Method 2: Using GitHub CLI

```bash
gh repo add-collaborator YOUR_USERNAME/antigravity-esp32-dashboard COLLABORATOR_USERNAME --permission=push
```

---

## Step 5: Share Project Information with Collaborator

Send your collaborator:

1. **Repository URL**: `https://github.com/YOUR_USERNAME/antigravity-esp32-dashboard`
2. **Setup Guide**: Point them to `SETUP_GUIDE.md` in the repository
3. **Clone command**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/antigravity-esp32-dashboard.git
   cd antigravity-esp32-dashboard
   npm install
   npm run dev
   ```

---

## 📋 What Your Collaborator Needs

### Hardware Requirements:
- ESP32 development board
- MPU6050 sensor
- USB cable for programming
- Jumper wires

### Software Requirements:
- Node.js (v16 or higher)
- Arduino IDE or PlatformIO
- Git installed on their computer

### Libraries for ESP32:
- WiFi.h
- AsyncTCP
- ESPAsyncWebServer
- ArduinoJson
- Adafruit_MPU6050
- Adafruit_Sensor
- Edge Impulse library (KHALID-project-1)
- eloquent_edgeimpulse

---

## 🔄 Collaboration Workflow

### For You (Repository Owner):

```bash
# Before starting work
git pull origin main

# After making changes
git add .
git commit -m "Description of changes"
git push origin main
```

### For Your Collaborator:

```bash
# Clone the repository (first time only)
git clone https://github.com/YOUR_USERNAME/antigravity-esp32-dashboard.git
cd antigravity-esp32-dashboard
npm install

# Before starting work
git pull origin main

# After making changes
git add .
git commit -m "Description of changes"
git push origin main
```

---

## 🌿 Best Practices for Collaboration

### 1. Use Branches for Features

```bash
# Create a new branch for a feature
git checkout -b feature/new-dashboard-widget

# Work on your changes
git add .
git commit -m "Add new dashboard widget"

# Push the branch
git push origin feature/new-dashboard-widget

# Create a Pull Request on GitHub for review
```

### 2. Communication

- Use GitHub Issues to track bugs and features
- Use Pull Requests for code review
- Add comments in code for complex logic
- Update README.md when adding new features

### 3. Avoid Conflicts

- Always `git pull` before starting work
- Communicate about which files you're working on
- Don't both edit the same file simultaneously
- Use branches for experimental features

---

## 🚨 Important Notes

### Files to NEVER Commit:

These are already in `.gitignore`, but make sure:
- ❌ `node_modules/` - Dependencies (too large)
- ❌ `.next/` - Build files
- ❌ `.env.local` - Environment variables with secrets
- ❌ Personal API keys or passwords

### Files to ALWAYS Commit:

- ✅ Source code (`app/`, `public/`)
- ✅ Configuration files (`package.json`, `tsconfig.json`)
- ✅ Documentation (`README.md`, `SETUP_GUIDE.md`)
- ✅ `.gitignore` file

---

## 🔐 Security Tips

1. **Never commit sensitive data**:
   - WiFi passwords
   - API keys
   - Personal information

2. **Use environment variables** for sensitive config:
   ```bash
   # Create .env.local (not committed)
   NEXT_PUBLIC_ESP32_IP=192.168.4.1
   ```

3. **Review code before pushing**:
   ```bash
   git diff  # See what changed
   git status  # See what will be committed
   ```

---

## 📞 Quick Reference Commands

```bash
# Check repository status
git status

# See what changed
git diff

# View commit history
git log --oneline

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Discard local changes
git checkout -- filename

# Update from remote
git pull origin main

# Push to remote
git push origin main
```

---

## 🆘 Troubleshooting

### "Permission denied" when pushing

Your collaborator hasn't accepted the invitation yet. Check their email.

### Merge conflicts

```bash
# Pull the latest changes
git pull origin main

# Fix conflicts in the files marked
# Look for <<<<<<< HEAD markers

# After fixing
git add .
git commit -m "Resolve merge conflicts"
git push origin main
```

### Forgot to pull before making changes

```bash
# Stash your changes
git stash

# Pull latest
git pull origin main

# Reapply your changes
git stash pop
```

---

## 📚 Additional Resources

- [GitHub Docs - Inviting Collaborators](https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-personal-account-on-github/managing-access-to-your-personal-repositories/inviting-collaborators-to-a-personal-repository)
- [Git Basics](https://git-scm.com/book/en/v2/Getting-Started-Git-Basics)
- [GitHub Flow Guide](https://guides.github.com/introduction/flow/)

---

**Ready to collaborate! 🚀**
