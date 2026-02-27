# FAHHH Extension — Complete Setup & Publishing Guide

## 📁 Final Folder Structure

```
fahhh-extension/
├── src/
│   └── extension.ts        ← Main logic
├── sounds/
│   └── fahhhhh.mp3         ← Your sound file
├── out/                    ← Auto-generated after compile (don't touch)
├── package.json
├── tsconfig.json
├── .vscodeignore
├── .gitignore
├── README.md
└── icon.png                ← (Optional) 128x128 PNG icon for Marketplace
```

---

## 🛠️ STEP 1 — Install Prerequisites

```bash
# Node.js (v18+ recommended) — https://nodejs.org
node --version   # check

# Install TypeScript and vsce globally
npm install -g typescript @vscode/vsce
```

---

## 🛠️ STEP 2 — Install Dependencies

Inside the `fahhh-extension/` folder:

```bash
cd fahhh-extension
npm install --save-dev @types/vscode @types/node typescript
```

---

## 🛠️ STEP 3 — Compile TypeScript → JavaScript

```bash
npm run compile
# This creates out/extension.js from src/extension.ts
```

To watch for changes while developing:
```bash
npm run watch
```

---

## 🧪 STEP 4 — Test Locally in VS Code

1. Open the `fahhh-extension/` folder in VS Code
2. Press **F5** — this opens a new Extension Development Host window
3. In that new window:
   - Open Command Palette (`Ctrl+Shift+P`)
   - Run **"FAHHH: Test Error Sound"** — you should hear the FAHHH!
   - Open a terminal, type something that causes an error
   - Watch the Problems panel for red errors

---

## 📦 STEP 5 — Package as .vsix (Install Locally Without Publishing)

```bash
vsce package
# Creates fahhh-error-sound-1.0.0.vsix
```

Install it directly in VS Code:
```bash
code --install-extension fahhh-error-sound-1.0.0.vsix
```

Or via UI: Extensions sidebar → `...` menu → **Install from VSIX...**

---

## 🌍 STEP 6 — Publish to VS Code Marketplace

### 6a. Create a Publisher Account
1. Go to https://marketplace.visualstudio.com/manage
2. Sign in with a Microsoft account
3. Click **Create publisher**, pick a unique publisher name
4. Update `"publisher": "your-publisher-name"` in `package.json`

### 6b. Get a Personal Access Token (PAT)
1. Go to https://dev.azure.com → Your org → User Settings → Personal Access Tokens
2. Click **New Token**
3. Name: `vsce`
4. Organization: **All accessible organizations**
5. Scopes: **Marketplace → Manage**
6. Copy the token

### 6c. Login with vsce
```bash
vsce login your-publisher-name
# Paste your PAT when prompted
```

### 6d. Publish!
```bash
vsce publish
# Done! Available on Marketplace within minutes
```

---

## 🔄 Updating the Extension

Bump the version in `package.json`, then:
```bash
vsce publish patch   # 1.0.0 → 1.0.1
vsce publish minor   # 1.0.0 → 1.1.0
vsce publish major   # 1.0.0 → 2.0.0
```

---

## 🐧 Linux Audio Note

The extension uses `mpg123` on Linux. Install it:
```bash
sudo apt install mpg123    # Debian/Ubuntu
sudo dnf install mpg123    # Fedora
sudo pacman -S mpg123      # Arch
```

## 🍎 macOS — No extra setup needed (uses built-in `afplay`)
## 🪟 Windows — No extra setup needed (uses PowerShell + Windows Media Player)

---

## ⚠️ Common Issues

| Problem | Fix |
|---|---|
| Sound doesn't play on Linux | Install mpg123 |
| `vsce: command not found` | `npm install -g @vscode/vsce` |
| `publisher not found` | Update publisher name in package.json |
| F5 doesn't open new window | Make sure you opened the extension folder (not a parent) |
| Sound plays on every keystroke | Increase `fahhh.cooldownMs` in settings |
