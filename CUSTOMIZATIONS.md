# WeKan Customizations (mehrabzn fork)

## Modern Dark Theme (Updated)

File: `client/components/main/modern-theme.css`

Refined professional dark theme inspired by modern Kanban designs (Dribbble, Linear-style).

**To activate on your server:**

1. Pull the latest changes:
   ```bash
   cd ~/wekan-custom
   git pull origin main
   ```

2. Ensure the CSS is imported. Create or edit `client/config/custom-theme.js`:
   ```javascript
   import '../components/main/modern-theme.css';
   ```

3. Rebuild and restart:
   ```bash
   docker compose up -d --build
   ```

**Alternative (no rebuild):** Use browser extension Stylus / Stylebot and paste the CSS content.

## Modules

- `imports/features/chat/` — Organizational real-time chat
- `imports/features/letters/` — Administrative correspondence

These are modular and ready for further integration (Blaze templates + routes).

## Server Update Workflow

```bash
cd ~/wekan-custom
git pull
# Edit docker-compose.yml if needed (ROOT_URL, etc.)
docker compose up -d --build
```

Always backup volumes before major updates.
