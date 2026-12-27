# Contributing to Call Remember

Thank you for your interest in improving **Call Remember**!

## Approval-First Workflow

To keep the live app clean, secure, and reliable, **all changes require owner review and approval before merging into `main`**:

1. **Share Your Idea First (Issues)**
   - For new features: open a **Feature Request** issue explaining *what* problem it solves and *how* it should work.
   - For bugs: open a **Bug Report** issue with steps to reproduce.
2. **Fork & Create a Branch**
   ```bash
   git checkout -b feat/short-description
   ```
3. **Keep Changes Minimal & Clean**
   - Avoid unnecessary dependencies or unrelated refactoring.
   - Follow existing TypeScript strict mode and Tailwind conventions.
   - Never commit secrets, API keys, `.env` files, or real personal customer data.
4. **Verify Before Opening a PR**
   ```bash
   npm run test
   npm run build
   ```
5. **Open a Pull Request**
   - Fill out the PR template clearly describing *what changed* and *why*.
   - Automated GitHub Actions checks will run tests and a production build.
   - The repository owner (`@mokshkanani`) will review your PR. If approved, it will be merged into `main` and automatically deployed to GitHub Pages.

> **Important:** Do not bypass checks or include silent fallbacks, unsafe HTML injection (`dangerouslySetInnerHTML`), or unvalidated third-party scripts.
