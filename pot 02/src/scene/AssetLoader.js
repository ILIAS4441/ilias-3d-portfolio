import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * Reusable AssetLoader with graceful fallback.
 * If an external GLB/GLTF asset is missing or fails to load,
 * it resolves to null so callers can seamlessly fall back to procedural meshes.
 */
export class AssetLoader {
  constructor() {
    this.gltfLoader = new GLTFLoader();
    this.cache = new Map();
  }

  async loadGLTF(url) {
    if (!url) return null;
    if (this.cache.has(url)) {
      return this.cache.get(url);
    }

    try {
      const gltf = await new Promise((resolve, reject) => {
        this.gltfLoader.load(url, resolve, undefined, reject);
      });
      this.cache.set(url, gltf);
      return gltf;
    } catch (err) {
      console.warn(`[AssetLoader] Optional asset unavailable (${url}); using procedural fallback.`, err?.message || err);
      return null;
    }
  }

  dispose() {
    this.cache.clear();
  }
}
