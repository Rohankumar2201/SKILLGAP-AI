# Contributing to SkillGap AI

First off — thanks for taking the time to contribute. This project is built for students and job seekers, so every improvement directly helps real people.

---

## 🧩 Ways to Contribute

### 1. Add or improve a role's skill list
The entire skill database lives in `app.js` inside the `DB` object. Each role has three categories:

```js
"your role name": {
  core:     ["skill1", "skill2", ...],   // Must-have — weighted 3x in ATS score
  tools:    ["tool1", "tool2", ...],     // Toolchain — weighted 2x
  keywords: ["word1", "word2", ...],     // Resume keywords — weighted 1x
}
```

**Rules for skill entries:**
- All lowercase (the resume text is lowercased before matching)
- Multi-word skills are fine: `"static timing analysis"`, `"rest api"`
- Keep each category to ~10 skills — quality over quantity
- Core skills = things interviewers actually ask about
- Tools = specific software, frameworks, platforms
- Keywords = domain vocabulary found in job descriptions

### 2. Add a new role
Add your role to the `DB` object in `app.js`, following the structure above. Then add any common aliases to the `ALIASES` object:

```js
const ALIASES = {
  // ...
  "your alias": "your role name",
};
```

And add a quick-pick chip in `index.html` if it's a common role:

```html
<span class="qr-chip" data-role="Your Role Name">Short</span>
```

### 3. Fix a bug or improve the UI
Open an issue first for anything beyond a small fix, so we can discuss before you spend time on it.

---

## 📋 How to Submit

### Step 1 — Fork the repo
Click **Fork** on the GitHub repo page.

### Step 2 — Clone your fork
```bash
git clone https://github.com/YOUR-USERNAME/skillgap-ai.git
cd skillgap-ai
```

### Step 3 — Make your changes
Edit the files directly. No build step needed — open `index.html` in a browser to test.

### Step 4 — Commit with a clear message
```bash
git add .
git commit -m "add: DevOps Engineer skill list update"
# or
git commit -m "fix: VLSI alias not matching 'chip designer'"
# or
git commit -m "ui: improve tag contrast on mobile"
```

### Step 5 — Push and open a Pull Request
```bash
git push origin main
```
Go to your fork on GitHub → click **Compare & pull request** → describe what you changed and why.

---

## ✅ Contribution Checklist

Before submitting a PR, confirm:

- [ ] Skill names are all **lowercase** in `app.js`
- [ ] New roles have all three categories: `core`, `tools`, `keywords`
- [ ] Tested locally — open `index.html` and run an analysis
- [ ] No new external dependencies added
- [ ] PR description explains what changed and why

---

## 🐛 Reporting Issues

Open a GitHub Issue with:
- What you expected to happen
- What actually happened
- Which browser / OS you're on
- Steps to reproduce (if it's a bug)

---

## 💬 Code Style

- Vanilla JS only — no frameworks, no build tools
- Keep functions small and named clearly
- Comments only where the logic isn't obvious
- CSS variables for all colors — don't hardcode hex values

---

Thanks again. Every PR that improves the skill database makes the tool more useful for thousands of job seekers.
