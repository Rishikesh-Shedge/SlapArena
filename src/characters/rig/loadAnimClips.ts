import { useEffect, useState } from 'react';
import * as THREE from 'three';

const clipCache = new Map<string, Promise<THREE.AnimationClip>>();

export function loadAnimClipJson(url: string): Promise<THREE.AnimationClip> {
  let cached = clipCache.get(url);
  if (!cached) {
    cached = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
        return res.json();
      })
      .then((json) => THREE.AnimationClip.parse(json));
    clipCache.set(url, cached);
  }
  return cached;
}

export function useAnimClipSet(
  clipUrls: Record<string, string>,
): Record<string, THREE.AnimationClip> {
  const [clips, setClips] = useState<Record<string, THREE.AnimationClip>>({});

  useEffect(() => {
    let cancelled = false;
    const entries = Object.entries(clipUrls);
    Promise.all(
      entries.map(async ([key, url]) => [key, await loadAnimClipJson(url)] as const),
    )
      .then((resolved) => {
        if (cancelled) return;
        const next: Record<string, THREE.AnimationClip> = {};
        for (const [key, clip] of resolved) {
          next[key] = clip;
        }
        setClips(next);
      })
      .catch((err) => {
        console.error('[useAnimClipSet] failed to load clips:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [clipUrls]);

  return clips;
}
