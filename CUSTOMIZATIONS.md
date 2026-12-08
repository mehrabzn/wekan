# WeKan Customizations (mehrabzn fork)

## Added Features

1. **Modern Theme CSS**  
   File: `client/components/main/modern-theme.css`  
   To activate: import it in a client file that loads early, e.g. add this line to `client/main.js` or create `client/config/theme-import.js`:
   ```js
   import './components/main/modern-theme.css';
   ```

2. **Organizational Chat**  
   Module: `imports/features/chat/messages.js`  
   Contains Messages & Conversations collections, publications, and methods.  
   To fully integrate: import the module on both server and client, add Blaze templates/routes, and add a menu entry.

3. **Administrative Letters / Correspondence**  
   Module: `imports/features/letters/letters.js`  
   Contains Letters collection, publications, and methods (create, send, update status).  
   Integration similar to chat: import + UI + routes.

## Architecture Note
All custom code is placed in `imports/features/` and separate CSS so that future upstream merges from wekan/wekan have minimal conflicts.

## Updating Your Running Docker WeKan Server

1. On the server, clone or pull this fork:
   ```bash
   git clone https://github.com/mehrabzn/wekan.git wekan-custom
   cd wekan-custom
   ```

2. (Optional) Complete the imports and any UI templates if you want full functionality.

3. Build a custom image:
   ```bash
   # Edit docker-compose.yml to enable build section for the wekan service
   # or use the official Dockerfile
   docker compose build wekan
   ```

4. In your existing production docker-compose.yml:
   - Keep the same volumes (database and files)
   - Change the wekan image to the newly built local image
   - Restart:
   ```bash
   docker compose down
   docker compose up -d
   ```

5. Test the UI and new features.

**Backup your volumes before switching images.**

For full details refer to the original specification documents.
