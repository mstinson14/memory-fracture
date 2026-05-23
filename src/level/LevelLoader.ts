import Phaser from 'phaser';

export default class LevelLoader {
    private scene: Phaser.Scene;
    private map!: Phaser.Tilemaps.Tilemap;
    private collisionLayer!: Phaser.Tilemaps.TilemapLayer;
    private scaleFactor: number = 1;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    public loadMap(mapKey: string): { tileLayer: Phaser.Tilemaps.TilemapLayer, collisionGroup: Phaser.Physics.Arcade.StaticGroup } {
        // 1. Create the map
        this.map = this.scene.make.tilemap({ key: mapKey });

        // 2. Link the tileset names in Tiled to our Phaser loaded images
        const bg1 = this.map.addTilesetImage('BG_1', 'tileset_bg');
        const bg1Dup = this.map.addTilesetImage('BG_1_dup', 'tileset_bg');
        const bg2 = this.map.addTilesetImage('BG_2', 'tileset_bg2');
        const bg3 = this.map.addTilesetImage('BG_3', 'tileset_bg3');
        const terrain = this.map.addTilesetImage('Terrain_and_Props', 'tileset_terrain');
        const terrainDup = this.map.addTilesetImage('Terrain_and_Props_dup', 'tileset_terrain');

        // 3. Render the layers
        // Array of tilesets to use for rendering
        const tilesets = [bg1, bg1Dup, bg2, bg3, terrain, terrainDup].filter(t => t !== null) as Phaser.Tilemaps.Tileset[];

        // Dynamically calculate scale so the map's total height perfectly matches the game canvas height
        const canvasHeight = this.scene.scale.height;
        this.scaleFactor = canvasHeight / this.map.heightInPixels;

        // Create Background Layers (Non-solid)
        // Note: Render order matters! Draw the furthest background first.
        const bgLayer3 = this.map.createLayer('Background 3', tilesets, 0, 0);
        if (bgLayer3) bgLayer3.setScale(this.scaleFactor);
        
        const bgLayer2 = this.map.createLayer('Background 2', tilesets, 0, 0);
        if (bgLayer2) bgLayer2.setScale(this.scaleFactor);

        const bgLayer1 = this.map.createLayer('Background', tilesets, 0, 0);
        if (bgLayer1) bgLayer1.setScale(this.scaleFactor);

        // Create Items Layer (Solid) - You named your platforms layer "Items"
        const itemsLayer = this.map.createLayer('Items', tilesets, 0, 0);
        
        if (!itemsLayer) {
            throw new Error("Failed to create 'Items' layer. Does it exist in the Tiled JSON?");
        }
        itemsLayer.setScale(this.scaleFactor);

        this.collisionLayer = itemsLayer;

        // 4. Setup water tile callbacks (ONLY water tiles will be checked for overlap)
        this.collisionLayer.forEachTile(tile => {
            if (tile.properties && tile.properties.is_water) {
                // Enable collision on this tile so overlap detects it
                tile.setCollision(true, true, true, true);
                // When any physics body overlaps with this tile, emit player_died
                tile.setCollisionCallback(() => {
                    this.scene.events.emit('player_died');
                }, this);
            }
        });

        // 5. Load Object Layer for solid collisions
        const collisionGroup = this.scene.physics.add.staticGroup();
        const collisionObjects = this.map.getObjectLayer('collisions') || this.map.getObjectLayer('Collisions');
        if (collisionObjects && collisionObjects.objects) {
            collisionObjects.objects.forEach(obj => {
                const x = (obj.x || 0) * this.scaleFactor;
                const y = (obj.y || 0) * this.scaleFactor;
                const width = (obj.width || 0) * this.scaleFactor;
                const height = (obj.height || 0) * this.scaleFactor;
                
                // Phaser Zones represent invisible rectangles. We need to offset x/y since Zone origin is 0.5, 0.5
                const zone = this.scene.add.zone(x + width / 2, y + height / 2, width, height);
                this.scene.physics.add.existing(zone, true); // true = static body
                collisionGroup.add(zone);
            });
        }

        // 6. Setup World bounds to match the SCALED map size
        this.scene.physics.world.setBounds(0, 0, this.map.widthInPixels * this.scaleFactor, this.map.heightInPixels * this.scaleFactor);
        
        // Disable bottom collision so the player falls through instead of walking on the bottom of the background
        this.scene.physics.world.checkCollision.down = false;

        return { tileLayer: this.collisionLayer, collisionGroup };
    }

    public getMapWidth(): number {
        // Map width in pixels * our dynamic scale factor
        return this.map ? this.map.widthInPixels * this.scaleFactor : 0;
    }
    
    public getMapHeight(): number {
        // Map height in pixels * our dynamic scale factor
        return this.map ? this.map.heightInPixels * this.scaleFactor : 0;
    }
}
