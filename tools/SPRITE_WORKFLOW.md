# AI Sprite Processing Playbook

This document outlines the workflow for ingesting AI-generated sprite sheets into the Memory Fracture game engine.

## 1. Prompt Generation Guidelines
When generating a new sprite sheet using an external AI tool (Midjourney, DALL-E, etc.), use the following strict guidelines to ensure the image is easily consumable:

- **Ban Backgrounds:** "Pure solid white background. No shadows, no ground plane."
- **Strict Layout:** "Arranged in a strict mathematical 4x4 grid."
- **Generous Padding:** "Huge wide empty gaps between every character. Characters must never physically touch or overlap."
- **No Artifacts:** "No text, no UI, no grid lines, no labels."

### Required Animation Layout (16 Frames Total)
- **Row 1:** Run Cycle (4 frames)
- **Row 2:** Jump Arc (4 frames: Takeoff, Ascend, Fall, Land)
- **Row 3:** Dash (4 frames)
- **Row 4:** Wall Slide (1 frame), Idle (3 frames)

## 2. Ingesting the Asset
1. Save the new AI generated image into the workspace as `public/assets/sprite_sheet.jpg` or `public/assets/player_sprites.png`.
2. Run the automated extraction pipeline:
   ```bash
   node tools/process_spritesheet.mjs
   ```

## 3. The Extraction Pipeline
The `process_spritesheet.mjs` script performs the following fully automated steps:
1. **Background Removal:** Aggressively scans for white/light-grey pixels and turns them completely transparent, explicitly handling JPG compression artifacts.
2. **Pixel Island Clustering:** Uses a Breadth-First Search (BFS) algorithm to find isolated islands of pixels. It merges disconnected particles (like dust or floating gun barrels) that are within 10 pixels of a character.
3. **Texture Packing:** Crops the exact bounding box of all 16 characters and repacks them into a mathematically perfect grid, aligning every character's feet to the floor of their cell.
4. **Output:** Saves the final asset as `public/assets/perfect_grid.png`.

## 4. Engine Configuration
The script will output the new uniform frame size in the terminal (e.g., `Frame dimensions for GameScene.ts: 413x535`).
You must manually update `src/scenes/GameScene.ts` to reflect the new sizes:

```typescript
this.load.spritesheet('player_sprite', '/assets/perfect_grid.png', {
    frameWidth: 413, // Update this
    frameHeight: 535 // Update this
});
```

Finally, adjust the `this.setScale()` call in `src/entities/Player.ts` to ensure the character is the correct physical size in the game world.
