const fs = require('fs');
const map = JSON.parse(fs.readFileSync('public/assets/memory-fracture.json'));

const goodBG1 = map.tilesets.find(t => t.name === 'BG_1');
const goodTerrain = map.tilesets.find(t => t.name === 'Terrain_and_Props');

for (let ts of map.tilesets) {
    if (ts.source && ts.source.includes('BG_1')) {
        delete ts.source;
        ts.name = 'BG_1_dup';
        ts.image = goodBG1.image;
        ts.imagewidth = goodBG1.imagewidth;
        ts.imageheight = goodBG1.imageheight;
        ts.tilewidth = goodBG1.tilewidth;
        ts.tileheight = goodBG1.tileheight;
        ts.margin = goodBG1.margin;
        ts.spacing = goodBG1.spacing;
        ts.columns = goodBG1.columns;
        ts.tilecount = goodBG1.tilecount;
    } else if (ts.source && ts.source.includes('Terrain_and_Props')) {
        delete ts.source;
        ts.name = 'Terrain_and_Props_dup';
        ts.image = goodTerrain.image;
        ts.imagewidth = goodTerrain.imagewidth;
        ts.imageheight = goodTerrain.imageheight;
        ts.tilewidth = goodTerrain.tilewidth;
        ts.tileheight = goodTerrain.tileheight;
        ts.margin = goodTerrain.margin;
        ts.spacing = goodTerrain.spacing;
        ts.columns = goodTerrain.columns;
        ts.tilecount = goodTerrain.tilecount;
    }
}

fs.writeFileSync('public/assets/memory-fracture.json', JSON.stringify(map, null, 2));
console.log("JSON fixed!");
