<!-- src/components/ModelViewer.vue -->
<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { cuts as staticCuts, type MeatCut } from '@/data/Cut.ts';

const props = defineProps<{
  activeCutId: string;
  scrollProgress: number; // Progreso del scroll (0: en tarjeta, 1: en parrilla)
}>();

const emit = defineEmits<{
  (e: 'loaded'): void; // Para avisarle al padre cuando termine la carga inicial
}>();

const cuts = ref<MeatCut[]>(staticCuts);

// Sincroniza el ID activo del prop con el índice del modelo 3D
const currentIndex = computed(() => {
  return cuts.value.findIndex(c => c.id === props.activeCutId);
});

const canvasRef = ref<HTMLCanvasElement | null>(null);

let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let animationFrameId: number;

let modelGroup: THREE.Group;
const loadedModels: (THREE.Group | null)[] = Array(cuts.value.length).fill(null);

// Cargar todos los modelos 3D secuencialmente
const loadAllModels = async () => {
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  loader.setDRACOLoader(dracoLoader);

  const loadOne = (index: number): Promise<void> => {
    return new Promise((resolve) => {
      const cut = cuts.value[index];

      loader.load(
        cut.file,
        (gltf) => {
          const model = gltf.scene;

          model.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = false;
              child.receiveShadow = false;
              if (child.material) {
                const materials = Array.isArray(child.material) ? child.material : [child.material];
                materials.forEach((mat) => {
                  (mat as THREE.MeshStandardMaterial).roughness = 0.55;
                });
              }
            }
          });

          // Centrar y escalar el modelo
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);
          
          const scaleAdjust = cut.scaleAdjust || 1.0;
          const scaleFactor = (2.2 / maxDim) * scaleAdjust;
          model.scale.set(scaleFactor, scaleFactor, scaleFactor);

          const center = box.getCenter(new THREE.Vector3());
          model.position.set(-center.x * scaleFactor, -center.y * scaleFactor + 0.35, -center.z * scaleFactor);

          const pivot = new THREE.Group();
          pivot.add(model);
          pivot.visible = (index === currentIndex.value);

          modelGroup.add(pivot);
          loadedModels[index] = pivot;

          // Avisamos al padre que el primer modelo ya cargó para quitar la pantalla de carga
          if (index === 0) emit('loaded');
          resolve();
        },
        undefined,
        (err) => {
          console.error(`Error al cargar ${cut.name}:`, err);
          resolve();
        }
      );
    });
  };

  for (let i = 0; i < cuts.value.length; i++) {
    await loadOne(i);
  }
};

// Sincronizar el modelo activo visible
watch(currentIndex, (newIdx) => {
  loadedModels.forEach((model, idx) => {
    if (model) {
      model.visible = (idx === newIdx);
      if (idx === newIdx) {
        model.rotation.set(0, 0, 0); // Resetear rotación
      }
    }
  });
});

// Arrastre para rotación
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };

const handleMouseDown = (e: MouseEvent) => {
  isDragging = true;
  previousMousePosition = { x: e.clientX, y: e.clientY };
};

const handleMouseMove = (e: MouseEvent) => {
  if (!isDragging) return;
  const deltaMove = {
    x: e.clientX - previousMousePosition.x,
    y: e.clientY - previousMousePosition.y
  };

  const activeModel = loadedModels[currentIndex.value];
  if (activeModel) {
    activeModel.rotation.y += deltaMove.x * 0.015;
    activeModel.rotation.x += deltaMove.y * 0.015;
    
    // Guardar acumulados al arrastrar, normalizados a un ciclo trigonométrico
    activeModel.userData.currentY = activeModel.rotation.y % (Math.PI * 2);
    activeModel.userData.currentX = activeModel.rotation.x % (Math.PI * 2);
    activeModel.userData.currentZ = activeModel.rotation.z % (Math.PI * 2);
  }

  previousMousePosition = { x: e.clientX, y: e.clientY };
};

const handleMouseUp = () => {
  isDragging = false;
};

const handleTouchStart = (e: TouchEvent) => {
  isDragging = true;
  previousMousePosition = { 
    x: e.touches[0].clientX, 
    y: e.touches[0].clientY 
  };
};

const handleTouchMove = (e: TouchEvent) => {
  if (!isDragging) return;
  const deltaMove = {
    x: e.touches[0].clientX - previousMousePosition.x,
    y: e.touches[0].clientY - previousMousePosition.y
  };

  const activeModel = loadedModels[currentIndex.value];
  if (activeModel) {
    activeModel.rotation.y += deltaMove.x * 0.015;
    activeModel.rotation.x += deltaMove.y * 0.015;
  }

  previousMousePosition = { 
    x: e.touches[0].clientX, 
    y: e.touches[0].clientY 
  };
};

// Inicializar Three.js
const initThree = () => {
  if (!canvasRef.value) return;

  scene = new THREE.Scene();
  
  renderer = new THREE.WebGLRenderer({
    canvas: canvasRef.value,
    antialias: true,
    alpha: true
  });

  const rect = canvasRef.value.getBoundingClientRect();
  camera = new THREE.PerspectiveCamera(24, rect.width / rect.height, 0.1, 100);
  camera.position.set(0, 0, 8);

  renderer.setSize(rect.width, rect.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));

  // Luces
  const ambient = new THREE.AmbientLight(0xffffff, 0.95);
  scene.add(ambient);

  const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.25);
  dirLight1.position.set(5, 8, 5);
  scene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0xcccccc, 0.5);
  dirLight2.position.set(-5, -3, 2);
  scene.add(dirLight2);

  modelGroup = new THREE.Group();
  scene.add(modelGroup);

  loadAllModels();

  const animate = () => {
    if (modelGroup) {
      const activeModel = loadedModels[currentIndex.value];
      if (activeModel) {
        const progress = props.scrollProgress || 0;
        
        // Ajustar dinámicamente la posición vertical (Y) según el progreso
        // t = 0 (en tarjeta): subimos (+0.18) para que encaje en el plato superior
        // t = 1 (en parrilla): bajamos a (0.00) para posicionar la base de la carne vertical sobre las rejillas
        const yOffset = 0.18 * (1 - progress) + 0.00 * progress;
        
        const center = activeModel.userData.originalCenter || new THREE.Vector3(0,0,0);
        const scaleFactor = activeModel.userData.scaleFactor || 1;
        
        activeModel.position.y = -center.y * scaleFactor + yOffset;

        // Escalar dinámicamente el modelo
        // t = 0: escala 100%
        // t = 1: escala 85% (para calzar de forma realista y grande en la parrilla)
        const currentScale = 1.0 * (1 - progress) + 0.85 * progress;
        activeModel.scale.set(
          scaleFactor * currentScale, 
          scaleFactor * currentScale, 
          scaleFactor * currentScale
        );

        // Inicializar userData para guardar el estado acumulado
        if (activeModel.userData.currentY === undefined) {
          activeModel.userData.currentY = activeModel.rotation.y;
        }
        if (activeModel.userData.currentX === undefined) {
          activeModel.userData.currentX = activeModel.rotation.x;
        }
        if (activeModel.userData.currentZ === undefined) {
          activeModel.userData.currentZ = activeModel.rotation.z;
        }

        // Si el usuario está al inicio (progress = 0), permitimos interactividad y auto-rotación
        if (progress <= 0.01) {
          if (isDragging) {
            activeModel.userData.currentY = activeModel.rotation.y;
            activeModel.userData.currentX = activeModel.rotation.x;
            activeModel.userData.currentZ = activeModel.rotation.z;
          } else {
            activeModel.userData.currentY += 0.005; // Auto-rotación en Y
            activeModel.rotation.y = activeModel.userData.currentY;
            activeModel.rotation.x = activeModel.userData.currentX;
            activeModel.rotation.z = activeModel.userData.currentZ;
          }
        } else {
          // Durante el scroll (progress > 0), interpolamos suavemente
          // targetX = Math.PI / 2.0: completamente acostado/plano sobre la parrilla
          const startY = activeModel.userData.currentY;
          const targetY = 0.65; 
          
          const startX = activeModel.userData.currentX;
          const targetX = Math.PI / 2.0; 
          
          const startZ = activeModel.userData.currentZ || 0;
          const targetZ = -0.18; 
          
          activeModel.rotation.y = startY * (1 - progress) + targetY * progress;
          activeModel.rotation.x = startX * (1 - progress) + targetX * progress;
          activeModel.rotation.z = startZ * (1 - progress) + targetZ * progress;
        }
      }
    }

    // Auto-redimensionar para responder al cambio de tamaño dinámico durante el scroll
    resizeThree();

    renderer.render(scene, camera);
    animationFrameId = requestAnimationFrame(animate);
  };

  animate();
};

const resizeThree = () => {
  if (!canvasRef.value || !camera || !renderer) return;
  const container = canvasRef.value.parentElement;
  if (container) {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
};

onMounted(() => {
  initThree();
  window.addEventListener('resize', handleResize);
});

const handleResize = () => {
  resizeThree();
};

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  cancelAnimationFrame(animationFrameId);
  if (renderer) renderer.dispose();
});
</script>

<template>
  <canvas 
    ref="canvasRef" 
    class="w-full h-full block cursor-grab active:cursor-grabbing"
    @mousedown="handleMouseDown"
    @mousemove="handleMouseMove"
    @mouseup="handleMouseUp"
    @mouseleave="handleMouseUp"
    @touchstart="handleTouchStart"
    @touchmove="handleTouchMove"
    @touchend="handleMouseUp"
  ></canvas>
</template>
