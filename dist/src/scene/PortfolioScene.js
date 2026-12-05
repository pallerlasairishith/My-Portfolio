import * as THREE from '../vendor/three/three.module.min.js';

const THEME_PALETTES = {
  dark: {
    bg: 0x030712,
    fog: 0x030712,
    ambientColor: 0x64748b,
    ambientIntensity: 0.9,
    keyLightColor: 0x38bdf8,
    keyLightIntensity: 2.5,
    rimLightColor: 0xc084fc,
    rimLightIntensity: 2.1,
    fillLightColor: 0x818cf8,
    fillLightIntensity: 1.4,
    coreColor: 0x0f172a,
    coreEmissive: 0x0ea5e9,
    coreEmissiveIntensity: 0.34,
    wireColor: 0x38bdf8,
    wireOpacity: 0.36,
    innerCoreColor: 0x818cf8,
    innerCoreEmissive: 0x6366f1,
    ringColors: [0x38bdf8, 0x818cf8, 0xc084fc],
    ringOpacity: 0.42,
    floaterColors: [0x38bdf8, 0x818cf8, 0xc084fc, 0x34d399],
    floaterOpacity: 0.24,
    particleColorA: 0x38bdf8,
    particleColorB: 0xc084fc,
    particleOpacity: 0.72,
  },
  light: {
    bg: 0xf8fafc,
    fog: 0xf8fafc,
    ambientColor: 0xffffff,
    ambientIntensity: 1.4,
    keyLightColor: 0x0284c7,
    keyLightIntensity: 2.1,
    rimLightColor: 0x6d28d9,
    rimLightIntensity: 1.7,
    fillLightColor: 0x4338ca,
    fillLightIntensity: 1.1,
    coreColor: 0xe2e8f0,
    coreEmissive: 0x0284c7,
    coreEmissiveIntensity: 0.14,
    wireColor: 0x0284c7,
    wireOpacity: 0.34,
    innerCoreColor: 0x4338ca,
    innerCoreEmissive: 0x4338ca,
    ringColors: [0x0284c7, 0x4338ca, 0x6d28d9],
    ringOpacity: 0.32,
    floaterColors: [0x0284c7, 0x4338ca, 0x6d28d9, 0x059669],
    floaterOpacity: 0.22,
    particleColorA: 0x0284c7,
    particleColorB: 0x6d28d9,
    particleOpacity: 0.48,
  },
};

function createCircleSpriteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.35, 'rgba(255, 255, 255, 0.75)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export class PortfolioScene {
  constructor(canvas, skills = [], initialTheme = 'dark') {
    this.canvas = canvas;
    this.skills = skills;
    this.theme = initialTheme === 'light' ? 'light' : 'dark';
    this.targetTheme = this.theme;
    this.focusedSkillId = null;
    this.scrollProgress = 0;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.drag = {
      active: false,
      lastX: 0,
      lastY: 0,
      rotX: 0.16,
      rotY: 0,
      velX: 0,
      velY: 0,
    };

    this.clock = new THREE.Clock();
    this.rafId = null;
    this.disposed = false;

    this.colorCurrent = {
      bg: new THREE.Color(THEME_PALETTES[this.theme].bg),
      wire: new THREE.Color(THEME_PALETTES[this.theme].wireColor),
      core: new THREE.Color(THEME_PALETTES[this.theme].coreColor),
      coreEmissive: new THREE.Color(THEME_PALETTES[this.theme].coreEmissive),
      innerCore: new THREE.Color(THEME_PALETTES[this.theme].innerCoreColor),
    };

    this._initRenderer();
    this._initScene();
    this._initLights();
    this._initCoreArtifact();
    this._initSkillNodes();
    this._initFloatingPolyhedra();
    this._initParticles();
    this._bindEvents();

    this.setTheme(this.theme, true);
    this._animate();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
  }

  _initScene() {
    const palette = THEME_PALETTES[this.theme];
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(palette.bg);
    this.scene.fog = new THREE.FogExp2(palette.fog, 0.044);

    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    this.camera = new THREE.PerspectiveCamera(48, aspect, 0.1, 100);
    this.camera.position.set(0, 0.2, 10.6);
  }

  _initLights() {
    const palette = THEME_PALETTES[this.theme];
    this.ambientLight = new THREE.AmbientLight(
      palette.ambientColor,
      palette.ambientIntensity
    );
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.PointLight(
      palette.keyLightColor,
      palette.keyLightIntensity,
      30
    );
    this.keyLight.position.set(6, 5, 6);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.PointLight(
      palette.rimLightColor,
      palette.rimLightIntensity,
      28
    );
    this.rimLight.position.set(-6, -4, 4);
    this.scene.add(this.rimLight);

    this.fillLight = new THREE.DirectionalLight(
      palette.fillLightColor,
      palette.fillLightIntensity
    );
    this.fillLight.position.set(0, 6, -4);
    this.scene.add(this.fillLight);
  }

  _initCoreArtifact() {
    const palette = THEME_PALETTES[this.theme];

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    this.heroGroup = new THREE.Group();
    this.worldGroup.add(this.heroGroup);

    const coreGeo = new THREE.IcosahedronGeometry(1.5, 1);
    this.coreMaterial = new THREE.MeshPhysicalMaterial({
      color: palette.coreColor,
      emissive: palette.coreEmissive,
      emissiveIntensity: palette.coreEmissiveIntensity,
      roughness: 0.22,
      metalness: 0.35,
      transparent: true,
      opacity: 0.72,
      flatShading: true,
    });
    this.coreMesh = new THREE.Mesh(coreGeo, this.coreMaterial);
    this.heroGroup.add(this.coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(1.68, 1);
    this.wireMaterial = new THREE.MeshBasicMaterial({
      color: palette.wireColor,
      wireframe: true,
      transparent: true,
      opacity: palette.wireOpacity,
    });
    this.wireMesh = new THREE.Mesh(wireGeo, this.wireMaterial);
    this.heroGroup.add(this.wireMesh);

    const innerGeo = new THREE.OctahedronGeometry(0.75, 0);
    this.innerMaterial = new THREE.MeshStandardMaterial({
      color: palette.innerCoreColor,
      emissive: palette.innerCoreEmissive,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.55,
      flatShading: true,
    });
    this.innerMesh = new THREE.Mesh(innerGeo, this.innerMaterial);
    this.heroGroup.add(this.innerMesh);

    this.rings = [];
    const ringConfigs = [
      { radius: 2.5, tube: 0.018, tiltX: Math.PI / 2.4, tiltZ: 0.2, speed: 0.28 },
      { radius: 3.1, tube: 0.015, tiltX: -Math.PI / 3.1, tiltZ: -0.45, speed: -0.22 },
      { radius: 3.7, tube: 0.013, tiltX: Math.PI / 5.5, tiltZ: 0.8, speed: 0.15 },
    ];

    ringConfigs.forEach((cfg, idx) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 120);
      const mat = new THREE.MeshBasicMaterial({
        color: palette.ringColors[idx % palette.ringColors.length],
        transparent: true,
        opacity: palette.ringOpacity,
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.x = cfg.tiltX;
      ring.rotation.z = cfg.tiltZ;
      ring.userData = { speed: cfg.speed };
      this.heroGroup.add(ring);
      this.rings.push(ring);
    });
  }

  _initSkillNodes() {
    this.skillOrbitGroup = new THREE.Group();
    this.heroGroup.add(this.skillOrbitGroup);
    this.skillMeshes = [];

    const count = Math.max(this.skills.length, 1);
    const geometries = [
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.BoxGeometry(0.25, 0.25, 0.25),
      new THREE.IcosahedronGeometry(0.17, 0),
      new THREE.TetrahedronGeometry(0.21, 0),
    ];

    this.skills.forEach((skill, i) => {
      const angle = (i / count) * Math.PI * 2;
      const orbitRadius = i % 2 === 0 ? 3.1 : 3.7;
      const verticalOffset = Math.sin(angle * 2) * 0.7;

      const nodeGroup = new THREE.Group();
      const geo = geometries[i % geometries.length];
      const mat = new THREE.MeshStandardMaterial({
        color: skill.nodeColor,
        emissive: skill.nodeColor,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.5,
        flatShading: true,
      });
      const mesh = new THREE.Mesh(geo, mat);

      const haloGeo = new THREE.RingGeometry(0.25, 0.3, 24);
      const haloMat = new THREE.MeshBasicMaterial({
        color: skill.nodeColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.34,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);

      nodeGroup.add(mesh);
      nodeGroup.add(halo);
      nodeGroup.userData = {
        skillId: skill.id,
        angle,
        orbitRadius,
        verticalOffset,
        mesh,
        halo,
        mat,
        haloMat,
      };

      this.skillOrbitGroup.add(nodeGroup);
      this.skillMeshes.push(nodeGroup);
    });
  }

  _initFloatingPolyhedra() {
    const palette = THEME_PALETTES[this.theme];
    this.floatersGroup = new THREE.Group();
    this.scene.add(this.floatersGroup);
    this.floaters = [];

    const shapes = [
      new THREE.IcosahedronGeometry(0.55, 0),
      new THREE.BoxGeometry(0.7, 0.7, 0.7),
      new THREE.OctahedronGeometry(0.52, 0),
      new THREE.DodecahedronGeometry(0.5, 0),
    ];

    const placements = [
      [-5.6, 2.9, -2.5],
      [5.8, 2.7, -3.2],
      [-6.2, -2.4, -1.8],
      [6.0, -2.6, -2.2],
      [-3.8, 4.1, -4.6],
      [4.2, -4.0, -4.5],
      [0.4, 4.4, -5.2],
      [-4.6, 0.3, -4.2],
    ];

    placements.forEach((pos, idx) => {
      const geo = shapes[idx % shapes.length];
      const mat = new THREE.MeshBasicMaterial({
        color: palette.floaterColors[idx % palette.floaterColors.length],
        wireframe: true,
        transparent: true,
        opacity: palette.floaterOpacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.userData = {
        baseY: pos[1],
        speedX: 0.14 + (idx % 3) * 0.06,
        speedY: 0.18 + (idx % 4) * 0.05,
        phase: idx * 0.9,
      };
      this.floatersGroup.add(mesh);
      this.floaters.push(mesh);
    });
  }

  _initParticles() {
    const palette = THEME_PALETTES[this.theme];
    const particleCount = 480;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colorA = new THREE.Color(palette.particleColorA);
    const colorB = new THREE.Color(palette.particleColorB);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = 4.5 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = (Math.random() - 0.5) * 14;
      positions[i3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 2.5;

      const mixed = colorA.clone().lerp(colorB, Math.random());
      colors[i3] = mixed.r;
      colors[i3 + 1] = mixed.g;
      colors[i3 + 2] = mixed.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.particleSprite = createCircleSpriteTexture();
    this.particleMaterial = new THREE.PointsMaterial({
      size: 0.13,
      map: this.particleSprite,
      vertexColors: true,
      transparent: true,
      opacity: palette.particleOpacity,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    this.particles = new THREE.Points(geo, this.particleMaterial);
    this.scene.add(this.particles);
  }

  _bindEvents() {
    this._onResize = () => {
      if (this.disposed) return;
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    };

    this._onPointerMove = (e) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
      this.pointer.targetX = nx;
      this.pointer.targetY = ny;

      if (this.drag.active) {
        const dx = e.clientX - this.drag.lastX;
        const dy = e.clientY - this.drag.lastY;
        this.drag.velY = dx * 0.0045;
        this.drag.velX = dy * 0.0045;
        this.drag.rotY += dx * 0.0065;
        this.drag.rotX = THREE.MathUtils.clamp(
          this.drag.rotX + dy * 0.0055,
          -0.9,
          0.9
        );
        this.drag.lastX = e.clientX;
        this.drag.lastY = e.clientY;
      }
    };

    this._onPointerDown = (e) => {
      if (
        e.target.closest(
          'a, button, input, textarea, select, label, .glass-panel, .glass-panel-glow'
        )
      ) {
        return;
      }
      this.drag.active = true;
      this.drag.lastX = e.clientX;
      this.drag.lastY = e.clientY;
    };

    this._onPointerUp = () => {
      this.drag.active = false;
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('pointerdown', this._onPointerDown, { passive: true });
    window.addEventListener('pointerup', this._onPointerUp, { passive: true });
  }

  setScrollProgress(progress) {
    this.scrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  focusSkill(skillId) {
    this.focusedSkillId = skillId;
  }

  setTheme(theme, immediate = false) {
    this.targetTheme = theme === 'light' ? 'light' : 'dark';
    this.theme = this.targetTheme;
    const palette = THEME_PALETTES[this.theme];

    this.ambientLight.color.setHex(palette.ambientColor);
    this.ambientLight.intensity = palette.ambientIntensity;
    this.keyLight.color.setHex(palette.keyLightColor);
    this.keyLight.intensity = palette.keyLightIntensity;
    this.rimLight.color.setHex(palette.rimLightColor);
    this.rimLight.intensity = palette.rimLightIntensity;
    this.fillLight.color.setHex(palette.fillLightColor);
    this.fillLight.intensity = palette.fillLightIntensity;

    this.rings.forEach((ring, idx) => {
      ring.material.color.setHex(palette.ringColors[idx % palette.ringColors.length]);
      ring.material.opacity = palette.ringOpacity;
    });

    this.floaters.forEach((mesh, idx) => {
      mesh.material.color.setHex(palette.floaterColors[idx % palette.floaterColors.length]);
      mesh.material.opacity = palette.floaterOpacity;
    });

    this.particleMaterial.opacity = palette.particleOpacity;

    if (immediate) {
      this.colorCurrent.bg.setHex(palette.bg);
      this.colorCurrent.wire.setHex(palette.wireColor);
      this.colorCurrent.core.setHex(palette.coreColor);
      this.colorCurrent.coreEmissive.setHex(palette.coreEmissive);
      this.colorCurrent.innerCore.setHex(palette.innerCoreColor);
      this._applyInterpolatedColors(palette);
    }
  }

  _applyInterpolatedColors(palette) {
    this.scene.background.copy(this.colorCurrent.bg);
    this.scene.fog.color.copy(this.colorCurrent.bg);
    this.wireMaterial.color.copy(this.colorCurrent.wire);
    this.wireMaterial.opacity = palette.wireOpacity;
    this.coreMaterial.color.copy(this.colorCurrent.core);
    this.coreMaterial.emissive.copy(this.colorCurrent.coreEmissive);
    this.coreMaterial.emissiveIntensity = palette.coreEmissiveIntensity;
    this.innerMaterial.color.copy(this.colorCurrent.innerCore);
    this.innerMaterial.emissive.copy(this.colorCurrent.innerCore);
  }

  _animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this._animate());

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;
    const palette = THEME_PALETTES[this.targetTheme];

    const lerpSpeed = Math.min(delta * 6, 1);
    this.colorCurrent.bg.lerp(new THREE.Color(palette.bg), lerpSpeed);
    this.colorCurrent.wire.lerp(new THREE.Color(palette.wireColor), lerpSpeed);
    this.colorCurrent.core.lerp(new THREE.Color(palette.coreColor), lerpSpeed);
    this.colorCurrent.coreEmissive.lerp(
      new THREE.Color(palette.coreEmissive),
      lerpSpeed
    );
    this.colorCurrent.innerCore.lerp(
      new THREE.Color(palette.innerCoreColor),
      lerpSpeed
    );
    this._applyInterpolatedColors(palette);

    this.pointer.x += (this.pointer.targetX - this.pointer.x) * 0.06;
    this.pointer.y += (this.pointer.targetY - this.pointer.y) * 0.06;

    if (!this.drag.active) {
      this.drag.rotY += this.drag.velY;
      this.drag.rotX = THREE.MathUtils.clamp(
        this.drag.rotX + this.drag.velX,
        -0.9,
        0.9
      );
      this.drag.velX *= 0.94;
      this.drag.velY *= 0.94;
      if (!this.reducedMotion) {
        this.drag.rotY += delta * 0.14;
      }
    }

    // Centered holographic space motion aligned with centered reference layout
    const scrollShiftY = THREE.MathUtils.lerp(0.25, -0.45, this.scrollProgress);
    const targetScale = THREE.MathUtils.lerp(0.95, 0.82, this.scrollProgress);

    this.worldGroup.position.x += (this.pointer.x * 0.25 - this.worldGroup.position.x) * 0.05;
    this.worldGroup.position.y += (scrollShiftY - this.worldGroup.position.y) * 0.06;
    this.worldGroup.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.06);

    this.heroGroup.rotation.y = this.drag.rotY + this.pointer.x * 0.32;
    this.heroGroup.rotation.x = this.drag.rotX - this.pointer.y * 0.2;

    if (!this.reducedMotion) {
      this.coreMesh.rotation.y = elapsed * 0.2;
      this.wireMesh.rotation.y = -elapsed * 0.12;
      this.innerMesh.rotation.x = elapsed * 0.42;
      this.innerMesh.rotation.z = elapsed * 0.28;

      this.rings.forEach((ring) => {
        ring.rotation.z += delta * ring.userData.speed;
      });

      this.floaters.forEach((mesh) => {
        const d = mesh.userData;
        mesh.rotation.x += delta * d.speedX;
        mesh.rotation.y += delta * d.speedY;
        mesh.position.y = d.baseY + Math.sin(elapsed * 0.7 + d.phase) * 0.35;
      });
    }

    this.skillMeshes.forEach((nodeGroup, idx) => {
      const data = nodeGroup.userData;
      const orbitSpeed = this.reducedMotion ? 0 : 0.2 + (idx % 3) * 0.05;
      const currentAngle = data.angle + elapsed * orbitSpeed;
      const isFocused = this.focusedSkillId === data.skillId;
      const radius = isFocused ? data.orbitRadius + 0.35 : data.orbitRadius;

      nodeGroup.position.set(
        Math.cos(currentAngle) * radius,
        data.verticalOffset + Math.sin(elapsed * 1.4 + idx) * 0.16,
        Math.sin(currentAngle) * radius
      );

      const targetNodeScale = isFocused ? 1.8 : 1.0;
      nodeGroup.scale.lerp(
        new THREE.Vector3(targetNodeScale, targetNodeScale, targetNodeScale),
        0.12
      );
      data.mat.emissiveIntensity = isFocused ? 1.4 : 0.45;
      data.haloMat.opacity = isFocused ? 0.92 : 0.34;

      if (!this.reducedMotion) {
        data.mesh.rotation.x += delta * 1.1;
        data.mesh.rotation.y += delta * 0.9;
      }
      data.halo.lookAt(this.camera.position);
    });

    const targetCamZ = 10.6 - this.scrollProgress * 1.2;
    this.camera.position.z += (targetCamZ - this.camera.position.z) * 0.05;
    this.camera.position.x += (this.pointer.x * 0.35 - this.camera.position.x) * 0.04;
    this.camera.position.y += (0.2 + this.pointer.y * 0.25 - this.camera.position.y) * 0.04;
    this.camera.lookAt(0, 0, 0);

    if (!this.reducedMotion) {
      this.particles.rotation.y = elapsed * 0.02 + this.pointer.x * 0.08;
      this.particles.rotation.x = this.pointer.y * 0.04;
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
    if (this.particleSprite) this.particleSprite.dispose();
    this.renderer.dispose();
  }
}
