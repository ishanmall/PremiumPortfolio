import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SkySystem } from './sky';

const _pos = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _fwd = new THREE.Vector3();

function mapPreset(themeMode) {
  if (themeMode === 'sunset' || themeMode === 'dusk') return 'sunset';
  if (themeMode === 'night' || themeMode === 'midnight' || themeMode === 'dark') return 'midnight';
  return 'day';
}

export default function VolumetricSky({ themeMode = 'day', storm = false }) {
  const { gl } = useThree();
  const skyRef = useRef(null);

  useEffect(() => {
    const rawGl = gl.getContext();
    const sky = new SkySystem(rawGl, { preset: mapPreset(themeMode), storm });
    gl.resetState();
    skyRef.current = sky;
    return () => {
      sky.dispose();
      skyRef.current = null;
      gl.resetState();
    };
  }, [gl]);

  useEffect(() => {
    if (!skyRef.current) return;
    skyRef.current.setPreset(mapPreset(themeMode));
  }, [themeMode]);

  useEffect(() => {
    if (!skyRef.current) return;
    skyRef.current.setStorm(storm);
  }, [storm]);

  useFrame((state, delta) => {
    const sky = skyRef.current;
    const { gl: renderer, scene, camera } = state;
    if (!sky) {
      renderer.render(scene, camera);
      return;
    }

    sky.update(delta);
    camera.updateMatrixWorld();
    camera.getWorldPosition(_pos);
    camera.matrixWorld.extractBasis(_right, _up, _fwd);
    _fwd.negate();

    const rawGl = renderer.getContext();
    rawGl.bindFramebuffer(rawGl.FRAMEBUFFER, null);
    rawGl.viewport(0, 0, renderer.domElement.width, renderer.domElement.height);

    sky.renderSky({
      fwd: [_fwd.x, _fwd.y, _fwd.z],
      right: [_right.x, _right.y, _right.z],
      up: [_up.x, _up.y, _up.z],
      pos: [_pos.x, _pos.y, _pos.z],
      tanHalf: Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)),
      aspect: camera.aspect,
    });

    renderer.resetState();
    const prevAutoClear = renderer.autoClear;
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(scene, camera);
    renderer.autoClear = prevAutoClear;
  }, 1);

  return null;
}
