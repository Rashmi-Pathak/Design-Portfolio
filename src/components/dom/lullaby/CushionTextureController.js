import * as THREE from 'three';

const MAX_TEXTURE_DIM = 1536;

/**
 * CushionTextureController
 * Strategic preloader with offscreen downscaling (preventing 4000x4000 VRAM spikes)
 * and GPU pre-upload via gl.initTexture() so cushion flips never hitch.
 */
export class CushionTextureController {
  constructor(maxAnisotropy = 8, gl = null) {
    this.gl = gl;
    this.cache = new Map();
    this.pending = new Map();
    this.maxAnisotropy = Math.max(1, Math.min(8, maxAnisotropy));
  }

  configureTexture(texture, repeat = [1, 1]) {
    const [rx, ry] = Array.isArray(repeat) ? repeat : [1, 1];
    const isTiled = rx > 1 || ry > 1;

    texture.flipY = false; // Standard glTF/GLB UV orientation
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = this.maxAnisotropy;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.wrapS = isTiled ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    texture.wrapT = isTiled ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    texture.repeat.set(rx, ry);
    texture.center.set(0.5, 0.5);
    texture.needsUpdate = true;
    if (this.gl && typeof this.gl.initTexture === 'function') {
      this.gl.initTexture(texture);
    }
    return texture;
  }

  load(path, repeat = [1, 1]) {
    if (!path) return Promise.resolve(null);
    if (this.cache.has(path)) {
      const existing = this.cache.get(path);
      const [rx, ry] = Array.isArray(repeat) ? repeat : [1, 1];
      if (existing.repeat.x !== rx || existing.repeat.y !== ry) {
        this.configureTexture(existing, repeat);
      }
      return Promise.resolve(existing);
    }
    if (this.pending.has(path)) {
      return this.pending.get(path);
    }

    const promise = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = async () => {
        try {
          if (typeof img.decode === 'function') {
            await img.decode().catch(() => {});
          }

          let source = img;
          const maxSide = Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height);

          // Downscale oversized prints (e.g. 4000x4000) to <= 1536px to eliminate GPU upload hitches
          if (maxSide > MAX_TEXTURE_DIM && typeof document !== 'undefined') {
            const scale = MAX_TEXTURE_DIM / maxSide;
            const w = Math.round((img.naturalWidth || img.width) * scale);
            const h = Math.round((img.naturalHeight || img.height) * scale);
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, w, h);
              source = canvas;
            }
          }

          const tex = new THREE.Texture(source);
          this.configureTexture(tex, repeat);
          this.cache.set(path, tex);
          this.pending.delete(path);
          resolve(tex);
        } catch {
          this.pending.delete(path);
          resolve(null);
        }
      };
      img.onerror = () => {
        this.pending.delete(path);
        resolve(null);
      };
      img.src = encodeURI(path);
    });

    this.pending.set(path, promise);
    return promise;
  }

  getCached(path) {
    return this.cache.get(path) || null;
  }

  preloadCollection(collection) {
    if (!collection?.prints) return;
    const colRepeat = collection.textureRepeat || [1, 1];
    collection.prints.forEach((p) => {
      this.load(p.path, p.textureRepeat || colRepeat);
    });
  }

  pruneDistantCollections(collections, activeCollectionIdx) {
    const keepPaths = new Set();
    for (let i = activeCollectionIdx - 1; i <= activeCollectionIdx + 1; i += 1) {
      const col = collections[i];
      if (!col) continue;
      col.prints.forEach((p) => keepPaths.add(p.path));
    }

    for (const [path, tex] of this.cache.entries()) {
      if (!keepPaths.has(path)) {
        tex.dispose();
        this.cache.delete(path);
      }
    }
  }

  disposeAll() {
    for (const tex of this.cache.values()) {
      tex.dispose();
    }
    this.cache.clear();
    this.pending.clear();
  }
}
