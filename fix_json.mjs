import('jimp').then(async m => {
    const fs = require('fs');
    const map = JSON.parse(fs.readFileSync('public/assets/memory-fracture.json'));
    
    const bg2Img = await m.Jimp.read('public/assets/BG_2.png');
    const bg3Img = await m.Jimp.read('public/assets/BG_3.png');
    
    for (let ts of map.tilesets) {
        if (ts.source && ts.source.includes('BG_2')) {
            delete ts.source;
            ts.name = 'BG_2';
            ts.image = 'BG_2.png';
            ts.imagewidth = bg2Img.bitmap.width;
            ts.imageheight = bg2Img.bitmap.height;
            ts.tilewidth = 16;
            ts.tileheight = 16;
            ts.margin = 0;
            ts.spacing = 0;
            ts.columns = Math.floor(ts.imagewidth / 16);
            ts.tilecount = ts.columns * Math.floor(ts.imageheight / 16);
        } else if (ts.source && ts.source.includes('BG_3')) {
            delete ts.source;
            ts.name = 'BG_3';
            ts.image = 'BG_3.png';
            ts.imagewidth = bg3Img.bitmap.width;
            ts.imageheight = bg3Img.bitmap.height;
            ts.tilewidth = 16;
            ts.tileheight = 16;
            ts.margin = 0;
            ts.spacing = 0;
            ts.columns = Math.floor(ts.imagewidth / 16);
            ts.tilecount = ts.columns * Math.floor(ts.imageheight / 16);
        } else if (ts.source && ts.source.includes('BG_1')) {
            delete ts.source;
            ts.name = 'BG_1_dup';
            ts.image = 'BG_1.png';
            ts.imagewidth = 1929;
            ts.imageheight = 400;
            ts.tilewidth = 16;
            ts.tileheight = 16;
            ts.margin = 0;
            ts.spacing = 0;
            ts.columns = 120;
            ts.tilecount = 3000;
        } else if (ts.source && ts.source.includes('Terrain_and_Props')) {
            delete ts.source;
            ts.name = 'Terrain_and_Props_dup';
            ts.image = 'Terrain_and_Props.png';
            ts.imagewidth = 320;
            ts.imageheight = 544;
            ts.tilewidth = 16;
            ts.tileheight = 16;
            ts.margin = 0;
            ts.spacing = 0;
            ts.columns = 20;
            ts.tilecount = 680;
        }
    }
    
    fs.writeFileSync('public/assets/memory-fracture.json', JSON.stringify(map, null, 2));
    console.log("JSON fixed!");
}).catch(console.error);
