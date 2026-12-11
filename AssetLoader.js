/**
 * AssetLoader - Loads GLB models from asset-manifest.json
 * Handles manifest parsing, critical preloading, and background loading
 */
export class AssetLoader {
    constructor(app, onProgress) {
        this.app = app;
        this.onProgress = onProgress || (() => {});
        this.manifest = null;
        this.loadedAssets = new Map();
        this.loadingPromises = new Map();
        this.assetRegistry = new Map();
    }

    async loadManifest(url) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to load manifest: ${response.status}`);
        this.manifest = await response.json();
        
        // Build flat registry for quick lookup
        for (const [groupName, group] of Object.entries(this.manifest.groups)) {
            for (const [key, path] of Object.entries(group.assets)) {
                this.assetRegistry.set(key, { path, group: groupName, key });
            }
        }
        
        console.log(`[AssetLoader] Manifest loaded: ${this.manifest.totalAssets} assets in ${Object.keys(this.manifest.groups).length} groups`);
        return this.manifest;
    }

    getAssetPath(key) {
        const entry = this.assetRegistry.get(key);
        return entry ? entry.path : null;
    }

    getAssetsByGroup(groupName) {
        const group = this.manifest?.groups[groupName];
        return group ? group.assets : {};
    }

    async loadGLB(key) {
        if (this.loadedAssets.has(key)) {
            return this.loadedAssets.get(key);
        }

        const path = this.getAssetPath(key);
        if (!path) {
            console.warn(`[AssetLoader] Asset not found: ${key}`);
            return null;
        }

        // Return existing promise if already loading
        if (this.loadingPromises.has(key)) {
            return this.loadingPromises.get(key);
        }

        const promise = this._loadGLBInternal(key, path);
        this.loadingPromises.set(key, promise);
        
        try {
            const asset = await promise;
            this.loadedAssets.set(key, asset);
            return asset;
        } finally {
            this.loadingPromises.delete(key);
        }
    }

    async _loadGLBInternal(key, path) {
        return new Promise((resolve, reject) => {
            this.app.assets.loadFromUrl(path, 'container', (err, asset) => {
                if (err) {
                    console.error(`[AssetLoader] Failed to load ${key}:`, err);
                    reject(err);
                    return;
                }
                
                // Wait for container to be ready
                asset.ready().then(() => {
                    const container = asset.resource;
                    if (!container) {
                        reject(new Error(`No resource in container for ${key}`));
                        return;
                    }
                    
                    // Extract model from container
                    const model = container.model || container.models?.[0];
                    if (!model) {
                        reject(new Error(`No model found in container for ${key}`));
                        return;
                    }
                    
                    // Instantiate the model
                    const entity = model.instantiateRenderEntity();
                    if (!entity) {
                        reject(new Error(`Failed to instantiate ${key}`));
                        return;
                    }
                    
                    // Add to scene root temporarily
                    this.app.root.addChild(entity);
                    entity.enabled = false; // Hidden until needed
                    
                    console.log(`[AssetLoader] Loaded: ${key}`);
                    resolve({ entity, model, container, key, path });
                }).catch(reject);
            });
        });
    }

    async preloadCritical(keys) {
        const total = keys.length;
        let loaded = 0;
        
        for (const key of keys) {
            if (!this.assetRegistry.has(key)) {
                console.warn(`[AssetLoader] Critical asset not in manifest: ${key}`);
                continue;
            }
            
            try {
                await this.loadGLB(key);
                loaded++;
                const percent = 10 + Math.floor((loaded / total) * 30);
                this.onProgress(percent, `Preloading critical assets...`, key);
            } catch (err) {
                console.error(`[AssetLoader] Critical asset failed: ${key}`, err);
            }
        }
    }

    async loadAllRemaining() {
        const allKeys = Array.from(this.assetRegistry.keys());
        const remaining = allKeys.filter(k => !this.loadedAssets.has(k) && !this.loadingPromises.has(k));
        const total = remaining.length;
        let loaded = 0;
        
        // Load in batches to avoid blocking
        const batchSize = 3;
        for (let i = 0; i < remaining.length; i += batchSize) {
            const batch = remaining.slice(i, i + batchSize);
            await Promise.allSettled(batch.map(key => this.loadGLB(key)));
            
            loaded += batch.length;
            const percent = 40 + Math.floor((loaded / total) * 60);
            this.onProgress(percent, `Loading assets...`, batch[batch.length - 1]);
        }
    }

    getEntity(key) {
        const asset = this.loadedAssets.get(key);
        return asset?.entity || null;
    }

    cloneEntity(key) {
        const asset = this.loadedAssets.get(key);
        if (!asset?.entity) return null;
        
        const clone = asset.entity.clone();
        this.app.root.addChild(clone);
        return clone;
    }

    spawnAt(key, position, rotation, scale) {
        const entity = this.cloneEntity(key);
        if (!entity) return null;
        
        if (position) entity.setPosition(position.x, position.y, position.z);
        if (rotation) entity.setEulerAngles(rotation.x, rotation.y, rotation.z);
        if (scale) entity.setLocalScale(scale.x, scale.y, scale.z);
        
        entity.enabled = true;
        return entity;
    }

    // Helper to get all assets of a type
    getAllEntities(groupName) {
        const assets = this.getAssetsByGroup(groupName);
        return Object.keys(assets).map(key => this.getEntity(key)).filter(Boolean);
    }
}