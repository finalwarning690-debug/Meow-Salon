# Cozy Cat Shop 3D

A lightweight, cozy 3D web game designed for **GitHub Pages** and **YouTube Playables** (mobile portrait-first + responsive desktop).

## Features
- **Cute Textured Sitting Kittens**: Procedural fur textures (Orange Tabby, Silver Tabby, Tuxedo, Calico, White Fluffy) with big glossy eyes, whiskers, blinking, ear twitches, head tilts, breathing, and tail wags.
- **Sunny Neighborhood Street Scene**: Concrete sidewalk patio, yellow curb, asphalt road, suburban houses, green lawn, trees, and drifting clouds.
- **Two Endless Gameplay Loops (Money-Only, No Levels)**:
  - **Grooming**: Pest Spray → Eye Drops (progress ring) → Brush & Clean for coins + speed stars.
  - **Adoption**: Match the customer's thought bubble to the right kitten bed to earn big coin payouts.
- **Shop Upgrades**: Bigger Spray, Faster Brush, Extra Cat Bed, Garden Flowers, and Cozy Patio Mat (auto-saved locally via `PlayablesSDK` adapter).
- **Zero Build Step**: Pure HTML5, CSS3, ES Modules, and a single Three.js import.

## Publish on GitHub Pages
1. Create a new GitHub repository (e.g., `cozy-cat-shop-3d`).
2. Upload all files in this folder (`index.html`, `styles.css`, `README.md`, and the `src/` folder).
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, pick `main` and `/ (root)`, then click **Save**.
5. After ~1 minute, your game will be live at `https://<your-username>.github.io/<repo-name>/`.
