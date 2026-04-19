import { Jimp } from 'jimp';
import fs from 'fs';

async function process() {
    console.log("Loading original sprite sheet...");
    // Accept either .png or .jpg
    let imgPath = 'public/assets/sprite_sheet.jpg';
    if (!fs.existsSync(imgPath)) {
        imgPath = 'public/assets/player_sprites.png';
    }
    const img = await Jimp.read(imgPath);
    const w = img.bitmap.width;
    const h = img.bitmap.height;
    
    console.log(`Original size: ${w}x${h}`);

    // Step 1: Remove white/light background (Aggressive for JPG artifacts)
    console.log("Removing background...");
    img.scan((x, y, idx) => {
        const r = img.bitmap.data[idx];
        const g = img.bitmap.data[idx+1];
        const b = img.bitmap.data[idx+2];
        
        if (r > 190 && g > 190 && b > 190) {
            if (Math.abs(r-g) < 30 && Math.abs(g-b) < 30) {
                img.bitmap.data[idx+3] = 0; // Transparent
            }
        }
    });

    // Step 2: Pixel Island Clustering (BFS)
    console.log("Clustering pixels into isolated frames...");
    let visited = new Uint8Array(w * h);
    let islands = [];
    
    const getAlpha = (x, y) => {
        if (x < 0 || x >= w || y < 0 || y >= h) return 0;
        return img.bitmap.data[(y * w + x) * 4 + 3];
    };

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const idx = y * w + x;
            if (!visited[idx] && getAlpha(x, y) > 0) {
                let island = { minX: x, maxX: x, minY: y, maxY: y, pixels: 0 };
                let queue = [[x, y]];
                visited[idx] = 1;
                
                let qIdx = 0;
                while (qIdx < queue.length) {
                    let [cx, cy] = queue[qIdx++];
                    island.pixels++;
                    
                    if (cx < island.minX) island.minX = cx;
                    if (cx > island.maxX) island.maxX = cx;
                    if (cy < island.minY) island.minY = cy;
                    if (cy > island.maxY) island.maxY = cy;
                    
                    for (let dy = -1; dy <= 1; dy++) {
                        for (let dx = -1; dx <= 1; dx++) {
                            let nx = cx + dx, ny = cy + dy;
                            if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                                let nIdx = ny * w + nx;
                                if (!visited[nIdx] && getAlpha(nx, ny) > 0) {
                                    visited[nIdx] = 1;
                                    queue.push([nx, ny]);
                                }
                            }
                        }
                    }
                }
                if (island.pixels > 30) islands.push(island);
            }
        }
    }

    // Step 3: Merge close islands
    let merged = true;
    while (merged) {
        merged = false;
        for (let i = 0; i < islands.length; i++) {
            for (let j = i + 1; j < islands.length; j++) {
                let a = islands[i], b = islands[j];
                let distY = Math.max(0, Math.max(a.minY - b.maxY, b.minY - a.maxY));
                let distX = Math.max(0, Math.max(a.minX - b.maxX, b.minX - a.maxX));
                
                // If parts are within 10 pixels of each other, group them (e.g. disconnected smoke particles or gun barrels)
                if (distX <= 10 && distY <= 10) {
                    a.minX = Math.min(a.minX, b.minX);
                    a.maxX = Math.max(a.maxX, b.maxX);
                    a.minY = Math.min(a.minY, b.minY);
                    a.maxY = Math.max(a.maxY, b.maxY);
                    a.pixels += b.pixels;
                    
                    islands.splice(j, 1);
                    merged = true;
                    break;
                }
            }
            if (merged) break;
        }
    }
    
    // Sort top-to-bottom, left-to-right
    islands.sort((a, b) => {
        let centerYA = (a.minY + a.maxY) / 2;
        let centerYB = (b.minY + b.maxY) / 2;
        if (Math.abs(centerYA - centerYB) < 150) {
            return a.minX - b.minX;
        }
        return centerYA - centerYB;
    });

    console.log(`Successfully extracted ${islands.length} frames.`);

    // Step 4: Pack into 4x4 grid
    let sprites = [];
    for (let is of islands) {
        const spriteImg = img.clone();
        spriteImg.crop({ x: is.minX, y: is.minY, w: is.maxX - is.minX + 1, h: is.maxY - is.minY + 1 });
        sprites.push(spriteImg);
    }
    
    if (sprites.length === 0) return;

    const maxW = Math.max(...sprites.map(s => s.bitmap.width));
    const maxH = Math.max(...sprites.map(s => s.bitmap.height));
    
    const cols = 4;
    const rows = Math.ceil(sprites.length / cols);
    
    const newImg = new Jimp({ width: maxW * cols, height: maxH * rows, color: 0x00000000 });
    
    for (let i = 0; i < sprites.length; i++) {
        const s = sprites[i];
        const gridX = i % cols;
        const gridY = Math.floor(i / cols);
        
        const offsetX = gridX * maxW + Math.floor((maxW - s.bitmap.width) / 2);
        const offsetY = gridY * maxH + (maxH - s.bitmap.height);
        
        newImg.composite(s, offsetX, offsetY);
    }
    
    await newImg.write('public/assets/perfect_grid.png');
    console.log(`Saved perfect_grid.png! Frame dimensions for GameScene.ts: ${maxW}x${maxH}`);
}

process().catch(console.error);
