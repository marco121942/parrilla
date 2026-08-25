<script setup lang="ts">
import {ref, computed, onMounted, onUnmounted} from 'vue';
import Cown from './components/cown/Index.vue'; // El toro SVG interactivo
import MeatDetailsCard from './components/MeatDetailsCard.vue'; // La tarjeta de detalles
import ModelViewer from './components/ModelViewer.vue'; // El visor 3D flotante
import Loading from './components/loading/index.vue';
import {cuts as staticCuts, type MeatCut} from '@/data/Cut.ts';
import SideSmoke from './components/smoke/Index.vue';


const loading = ref(true)

onMounted(() => {
  // Aquí realizarías las cargas iniciales
  setTimeout(() => {
    loading.value = false
  }, 3500)
})

const cuts = ref<MeatCut[]>(staticCuts);

// Picaña por defecto
const currentIndex = ref(4);
const activeCut = computed(() => cuts.value[currentIndex.value]);

// Función para cambiar de corte
const selectCut = (id: string) => {
  const foundIdx = cuts.value.findIndex(c => c.id === id);
  if (foundIdx !== -1) {
    currentIndex.value = foundIdx;
  }
};

// Estado para abrir/cerrar el modal del menú
const isMenuOpen = ref(false);

// --- LOGICA DE SCROLL INTERPOLADO PARA EL MODELO 3D ---
const scrollProgress = ref(0);
const canvasStyle = ref({
  position: 'fixed' as const,
  left: '0px',
  top: '0px',
  width: '0px',
  height: '0px',
  transform: 'translate3d(0,0,0)',
  pointerEvents: 'auto' as 'auto' | 'none',
  zIndex: 40
});

let trackingFrameId: number;

const trackScroll = () => {
  const anchorCard = document.getElementById('3d-card-anchor');
  const anchorGrill = document.getElementById('3d-grill-anchor');

  if (!anchorCard || !anchorGrill) {
    trackingFrameId = requestAnimationFrame(trackScroll);
    return;
  }

  const cardRect = anchorCard.getBoundingClientRect();
  const grillRect = anchorGrill.getBoundingClientRect();

  // Calcular el scrollY exacto donde la parrilla se centra en la pantalla
  const yGrillAbsolute = grillRect.top + window.scrollY;
  const targetScrollY = yGrillAbsolute + grillRect.height / 2 - window.innerHeight / 2;

  // El progreso t es 0 en el tope de la página (scrollY = 0) y 1 cuando llegamos a la parrilla
  let t = 0;
  if (window.scrollY <= 0) {
    t = 0;
  } else if (window.scrollY >= targetScrollY) {
    t = 1;
  } else {
    t = window.scrollY / targetScrollY;
  }

  // Interpolación suave con inercia (Inertia Lerp)
  const k = 0.12;
  scrollProgress.value += (t - scrollProgress.value) * k;

  const currentT = scrollProgress.value;

  // Interpolar las coordenadas de pantalla para el canvas flotante
  const targetLeft = cardRect.left * (1 - currentT) + grillRect.left * currentT;
  const targetTop = cardRect.top * (1 - currentT) + grillRect.top * currentT;
  const targetWidth = cardRect.width * (1 - currentT) + grillRect.width * currentT;
  const targetHeight = cardRect.height * (1 - currentT) + grillRect.height * currentT;

  canvasStyle.value = {
    position: 'fixed',
    left: `${targetLeft}px`,
    top: `${targetTop}px`,
    width: `${targetWidth}px`,
    height: `${targetHeight}px`,
    transform: 'translate3d(0,0,0)',
    pointerEvents: (currentT > 0.05 ? 'none' : 'auto') as 'auto' | 'none',
    zIndex: 40
  };

  trackingFrameId = requestAnimationFrame(trackScroll);
};

onMounted(() => {
  trackingFrameId = requestAnimationFrame(trackScroll);
});

onUnmounted(() => {
  cancelAnimationFrame(trackingFrameId);
});
</script>

<template>
  <div class="min-h-screen w-full flex flex-col bg-black text-white">

    <SideSmoke />

    <!-- 1. HEADER SUPERIOR REAL (Fondo negro, logo vaquero, menú y barra de contacto roja) -->
    <header
        class="w-full max-w-[1300px] mx-auto px-6 py-6 md:py-12 flex flex-col md:flex-row justify-between items-center gap-6 border-b border-neutral-900 z-20 bg-black relative min-h-[90px]">

      <!-- Menú de Navegación (Agrandado, uppercase con diamantes rojos) - Lado Izquierdo en Desktop -->
      <nav
          class="flex items-center justify-center md:justify-start gap-8 text-xs md:text-sm uppercase tracking-[0.2em] text-neutral-300 font-bold order-2 md:order-1">
        <a href="#" class="hover:text-white transition duration-200">INICIO</a>
        <span class="text-red-700 text-[10px]">◆</span>
        <a href="#"
           class="text-white hover:text-white transition duration-200 border-b border-red-600 pb-1.5">CORTES</a>
        <span class="text-red-700 text-[10px]">◆</span>
        <a href="#" class="hover:text-white transition duration-200">CONTACTO</a>
      </nav>

      <!-- Logo Vaquero (Centrado al medio absoluto en Desktop, centrado en flujo en Mobile) -->
      <div
          class="relative w-48 h-20 md:h-16 flex items-center justify-center order-1 md:order-2 md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2">
        <img
            :src="'/assets/vaquero.png'"
            class="absolute top-[-8px] md:top-[-12px] w-32 h-32 md:w-40 md:h-40 object-contain z-30 drop-shadow-[0_12px_28px_rgba(0,0,0,0.95)] hover:scale-110 transition-all duration-300"
            alt="Vaquero Bar de Carnes Logo"
        />
      </div>

      <!-- Bloque Unificado de Contacto (Agrandado, Fondo Rojo, WhatsApp y Ubicación) - Lado Derecho en Desktop -->
      <div
          class="flex items-center justify-center bg-[#6a0d0d] border border-red-900/50 rounded-lg px-5 py-3 gap-5 text-xs md:text-sm font-bold text-white shadow-lg whitespace-nowrap order-3 md:order-3">
        <!-- WhatsApp -->
        <a href="https://wa.me/51994008658" target="_blank"
           class="flex items-center gap-2.5 hover:opacity-80 transition">
          <!-- WhatsApp Icono Teléfono SVG -->
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"
               stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round"
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
          </svg>
          <span class="text-white">+51 994 008 658</span>
        </a>
        <!-- Separador vertical -->
        <div class="h-5 w-[1px] bg-red-900/60"></div>
        <!-- Ubicación -->
        <a href="https://maps.google.com/?q=Jr.+Alejandro+O.+Deustua+356,+El+Tambo,+Huancayo" target="_blank"
           class="flex items-center gap-2.5 hover:opacity-80 transition">
          <!-- Pin de Ubicación SVG -->
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"
               stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
          </svg>
          <span class="text-white">Jr. Alejandro O. Deustua 356 - Huancayo</span>
        </a>
      </div>

    </header>

    <!-- VISOR 3D FLOTANTE INTERPOLADO (Viaja entre la tarjeta y la parrilla por scroll) -->
    <div :style="canvasStyle">
      <ModelViewer
          :active-cut-id="activeCut.id"
          :scroll-progress="scrollProgress"
      />
    </div>

    <!-- CONTENEDOR CENTRAL OSCURO (Contiene el detalle de la carne + 3D a la izquierda, toro a la derecha, y beneficios abajo) -->
    <div
        class="flex-grow w-full bg-black flex flex-col items-center justify-start px-6 pt-12 pb-12 md:pt-16 md:pb-16 gap-12">

      <!-- Fila 1: Grid de detalles carne (izq) y vaca (der) -->
      <div class="flex flex-col md:flex-row items-center justify-center gap-16 w-full max-w-[1300px] mx-auto px-6">

        <!-- DETALLES DE LA CARNE Y 3D (IZQUIERDA - Vertical Stack) -->
        <div class="w-full md:w-[45%] flex flex-col gap-6 max-w-[520px]">
          <!-- Tarjeta de Detalles principal -->
          <MeatDetailsCard :active-cut="activeCut"/>

          <!-- Dos Mini Carnes Rápidas (Vacío y Entraña usando imágenes de public) -->
          <div class="grid grid-cols-2 gap-4">

            <!-- Botón Vacío -->
            <button
                @click="selectCut('vacio')"
                class="flex items-center gap-4 p-4 rounded-xl border border-neutral-900 bg-[#0a0a0a]/80 text-left hover:border-red-950/60 transition duration-300 group"
                :class="{ 'border-red-900 bg-red-950/15': activeCut.id === 'vacio' }"
            >
              <img :src="'/assets/vaca.png'"
                   class="w-16 h-10 rounded object-contain bg-neutral-950 border border-neutral-900" alt="Vacío"/>
              <div class="flex-grow">
                <h4 class="text-xs font-black uppercase text-white">Vacío</h4>
                <div class="flex items-center gap-1 mt-0.5">
                  <div class="h-[1px] w-6 bg-red-800/60"></div>
                  <span class="text-red-600 text-[8px]">★</span>
                  <div class="h-[1px] w-6 bg-red-800/60"></div>
                </div>
                <p class="text-[9px] text-red-600 font-bold mt-1">Ver corte &gt;</p>
              </div>
            </button>

            <!-- Botón Entraña -->
            <button
                @click="selectCut('entrana')"
                class="flex items-center gap-4 p-4 rounded-xl border border-neutral-900 bg-[#0a0a0a]/80 text-left hover:border-red-950/60 transition duration-300 group"
                :class="{ 'border-red-900 bg-red-950/15': activeCut.id === 'entrana' }"
            >
              <img :src="'/assets/vaca-1.png'"
                   class="w-16 h-10 rounded object-contain bg-neutral-950 border border-neutral-900" alt="Entraña"/>
              <div class="flex-grow">
                <h4 class="text-xs font-black uppercase text-white">Entraña</h4>
                <div class="flex items-center gap-1 mt-0.5">
                  <div class="h-[1px] w-6 bg-red-800/60"></div>
                  <span class="text-red-600 text-[8px]">★</span>
                  <div class="h-[1px] w-6 bg-red-800/60"></div>
                </div>
                <p class="text-[9px] text-red-600 font-bold mt-1">Ver corte &gt;</p>
              </div>
            </button>

          </div>
        </div>

        <!-- Vaca interactiva (DERECHA) -->
        <div
            class="w-full md:w-[55%] flex items-center justify-center aspect-[1280/832] max-w-[620px] relative rounded-2xl overflow-hidden border border-neutral-900/60 shadow-2xl bg-black">
          <!-- Fondo de madera y chispas a los pies de la vaca -->
          <img
              :src="'/assets/fondo-1.png'"
              class="absolute inset-0 w-full h-full object-cover opacity-90 select-none pointer-events-none"
              alt="Fondo a los pies de la vaca"
          />
          <!-- Vaca interactiva encima -->
          <Cown
              :active-cut-id="activeCut.id"
              @select-cut="selectCut"
              class="relative z-10 w-[88%] h-[88%] mt-[-5%] drop-shadow-[0_12px_24px_rgba(0,0,0,0.95)]"
          />
        </div>

      </div>

      <!-- Fila 2: Beneficios de 4 columnas (adentro del contenedor oscuro, debajo de la vaca/carne) -->
      <div
          class="w-full max-w-[1300px] mx-auto px-6 border-t border-neutral-900/60 pt-8 grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-0 md:divide-x md:divide-red-950/60">

        <!-- Columna 1: SABOR QUE IMPACTA -->
        <div class="flex items-center gap-4 text-left md:pr-6">
          <img :src="'/assets/icons/png/icon-flame.png'" class="w-10 h-10 object-contain shrink-0"
               alt="Sabor que impacta"/>

          <div>
            <h4 class="text-xs font-black uppercase text-white tracking-wider">Sabor que impacta</h4>
            <p class="text-[9px] text-neutral-400 mt-1 leading-normal">Selección premium, maduración perfecta y cocción
              ideal.</p>
          </div>
        </div>

        <!-- Columna 2: CALIDAD GARANTIZADA -->
        <div class="flex items-center gap-4 text-left md:px-6">
          <img :src="'/assets/icons/png/icon-medal-isolated.png'" class="w-10 h-10 object-contain shrink-0"
               alt="Calidad garantizada"/>
          <div>
            <h4 class="text-xs font-black uppercase text-white tracking-wider">Calidad garantizada</h4>
            <p class="text-[9px] text-neutral-400 mt-1 leading-normal">Carne 100% seleccionada de los mejores
              cortes.</p>
          </div>
        </div>

        <!-- Columna 3: EXPERTOS EN CARNES -->
        <div class="flex items-center gap-4 text-left md:px-6">
          <img :src="'/assets/icons/png/icon-knives-isolated.png'" class="w-10 h-10 object-contain shrink-0"
               alt="Expertos en carnes"/>
          <div>
            <h4 class="text-xs font-black uppercase text-white tracking-wider">Expertos en carnes</h4>
            <p class="text-[9px] text-neutral-400 mt-1 leading-normal">Pasión y técnica en cada detalle para una
              experiencia única.</p>
          </div>
        </div>

        <!-- Columna 4: PARRILLA QUE ENCIENDE -->
        <div class="flex items-center gap-4 text-left md:pl-6">
          <img :src="'/assets/icons/png/icon-grill-isolated.png'" class="w-10 h-10 object-contain shrink-0"
               alt="Parrilla que enciende"/>
          <div>
            <h4 class="text-xs font-black uppercase text-white tracking-wider">Parrilla que enciende</h4>
            <p class="text-[9px] text-neutral-400 mt-1 leading-normal">Aromas, brasas y el punto perfecto en cada
              bocado.</p>
          </div>
        </div>

      </div>

    </div>

    <!-- 3. SECCIÓN: PUNTOS DE COCCIÓN (Guía del Asado) -->
    <section class="w-full bg-[#070707] border-t border-neutral-900/80 py-16 px-6 relative text-white">

      <!-- Cabecera de la Sección -->
      <div class="text-center mb-12">
        <span
            class="text-[10px] font-black uppercase tracking-[0.3em] text-red-600 flex items-center justify-center gap-2">
          <span>◆</span> GUÍA DEL ASADO <span>◆</span>
        </span>
        <h2 class="text-2xl md:text-3xl font-black uppercase text-white tracking-wide font-serif mt-2">
          PUNTOS DE COCCIÓN
        </h2>
        <div class="flex items-center justify-center gap-1.5 mt-2">
          <div class="h-[1px] w-6 bg-red-950"></div>
          <span class="text-red-600 text-[10px]">★</span>
          <div class="h-[1px] w-6 bg-red-950"></div>
        </div>
      </div>

      <!-- Grid de 3 Columnas: Izquierda (Cocciones 1-3), Centro (Parrilla), Derecha (Cocciones 4-6) -->
      <div
          class="w-full max-w-[1300px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_2.5fr_1fr] gap-6 lg:gap-12 items-center">

        <!-- COLUMNA IZQUIERDA: PUNTOS 1 - 3 (Estructura Vertical) -->
        <div class="flex flex-col gap-6 max-w-[340px] mx-auto w-full">

          <!-- Card 1: BLEU -->
          <div
              class="border border-red-950/25 bg-neutral-950/60 rounded-xl p-3 flex flex-col items-center hover:border-red-900/50 transition duration-300 w-full">
            <img
                :src="'/assets/img/meat-slice-bleu.png'"
                class="w-full h-16 md:h-20 object-contain select-none pointer-events-none"
                alt="Bleu"
            />
            <h4 class="text-xs font-black uppercase text-white tracking-widest text-center mt-3">Bleu</h4>
            <div class="flex items-center justify-center gap-1.5 mt-1">
              <div class="h-[1px] w-6 bg-red-950/60"></div>
              <span class="text-red-600 text-[8px]">★</span>
              <div class="h-[1px] w-6 bg-red-950/60"></div>
            </div>
            <p class="text-[10px] text-neutral-400 text-center mt-2 leading-normal">Muy rojo por dentro, sellado por
              fuera.</p>
            <div class="flex items-center justify-center gap-1 text-[9px] text-red-500 font-black mt-2.5">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24"
                   stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>2 - 3 MIN</span>
            </div>
          </div>

          <!-- Card 2: JUGOSO -->
          <div
              class="border border-red-950/25 bg-neutral-950/60 rounded-xl p-3 flex flex-col items-center hover:border-red-900/50 transition duration-300 w-full">
            <img
                :src="'/assets/img/meat-slice-jugoso.png'"
                class="w-full h-16 md:h-20 object-contain select-none pointer-events-none"
                alt="Jugoso"
            />
            <h4 class="text-xs font-black uppercase text-white tracking-widest text-center mt-3">Jugoso</h4>
            <div class="flex items-center justify-center gap-1.5 mt-1">
              <div class="h-[1px] w-6 bg-red-950/60"></div>
              <span class="text-red-600 text-[8px]">★</span>
              <div class="h-[1px] w-6 bg-red-800/60"></div>
            </div>
            <p class="text-[10px] text-neutral-400 text-center mt-2 leading-normal">Rojo intenso en el centro, muy
              jugoso.</p>
            <div class="flex items-center justify-center gap-1 text-[9px] text-red-500 font-black mt-2.5">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24"
                   stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>3 - 4 MIN</span>
            </div>
          </div>

          <!-- Card 3: TÉRMINO MEDIO -->
          <div
              class="border border-red-950/25 bg-neutral-950/60 rounded-xl p-3 flex flex-col items-center hover:border-red-900/50 transition duration-300 w-full">
            <img
                :src="'/assets/img/meat-slice-termino-medio.png'"
                class="w-full h-16 md:h-20 object-contain select-none pointer-events-none"
                alt="Término Medio"
            />
            <h4 class="text-xs font-black uppercase text-white tracking-widest text-center mt-3">Término Medio</h4>
            <div class="flex items-center justify-center gap-1.5 mt-1">
              <div class="h-[1px] w-6 bg-red-950/60"></div>
              <span class="text-red-600 text-[8px]">★</span>
              <div class="h-[1px] w-6 bg-red-950/60"></div>
            </div>
            <p class="text-[10px] text-neutral-400 text-center mt-2 leading-normal">Rosado en el centro, jugoso y
              tierno.</p>
            <div class="flex items-center justify-center gap-1 text-[9px] text-red-500 font-black mt-2.5">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24"
                   stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>5 - 6 MIN</span>
            </div>
          </div>

        </div>

        <!-- COLUMNA CENTRAL: ÁREA DE LA PARRILLA (Actúa como ancla para el modelo 3D, sin cortes de círculo) -->
        <div class="flex items-center justify-center">
          <div
              id="3d-grill-anchor"
              class="w-full max-w-[720px] aspect-square flex flex-col items-center justify-center relative z-0"
          >
            <!-- Imagen de la parrilla completa y sin cortes (con máscara radial para desvanecer los bordes cuadrados) -->
            <img
                :src="'/assets/img/parrilla.png'"
                class="absolute inset-0 w-full h-full object-contain scale-[1.2] select-none pointer-events-none z-0"
                style="mask-image: radial-gradient(circle, black 50%, transparent 88%); -webkit-mask-image: radial-gradient(circle, black 50%, transparent 88%);"
                alt="Parrilla de Carbón"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-red-950/5 to-transparent pointer-events-none z-10"></div>
            <!-- El canvas flotante se posicionará exactamente encima de este div al hacer scroll -->
          </div>
        </div>

        <!-- COLUMNA DERECHA: PUNTOS 4 - 6 (Estructura Vertical) -->
        <div class="flex flex-col gap-6 max-w-[340px] mx-auto w-full">

          <!-- Card 4: TRES CUARTOS -->
          <div
              class="border border-red-950/25 bg-neutral-950/60 rounded-xl p-3 flex flex-col items-center hover:border-red-900/50 transition duration-300 w-full">
            <img
                :src="'/assets/img/meat-slice-tres-cuartos.png'"
                class="w-full h-16 md:h-20 object-contain select-none pointer-events-none"
                alt="Tres Cuartos"
            />
            <h4 class="text-xs font-black uppercase text-white tracking-widest text-center mt-3">Tres Cuartos</h4>
            <div class="flex items-center justify-center gap-1.5 mt-1">
              <div class="h-[1px] w-6 bg-red-950/60"></div>
              <span class="text-red-600 text-[8px]">★</span>
              <div class="h-[1px] w-6 bg-red-950/60"></div>
            </div>
            <p class="text-[10px] text-neutral-400 text-center mt-2 leading-normal">Muy poco rosado en el centro, más
              firme.</p>
            <div class="flex items-center justify-center gap-1 text-[9px] text-red-500 font-black mt-2.5">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24"
                   stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>6 - 7 MIN</span>
            </div>
          </div>

          <!-- Card 5: BIEN COCIDO -->
          <div
              class="border border-red-950/25 bg-neutral-950/60 rounded-xl p-3 flex flex-col items-center hover:border-red-900/50 transition duration-300 w-full">
            <img
                :src="'/assets/img/meat-slice-bien-cocido.png'"
                class="w-full h-16 md:h-20 object-contain select-none pointer-events-none"
                alt="Bien Cocido"
            />
            <h4 class="text-xs font-black uppercase text-white tracking-widest text-center mt-3">Bien Cocido</h4>
            <div class="flex items-center justify-center gap-1.5 mt-1">
              <div class="h-[1px] w-6 bg-red-950/60"></div>
              <span class="text-red-600 text-[8px]">★</span>
              <div class="h-[1px] w-6 bg-red-950/60"></div>
            </div>
            <p class="text-[10px] text-neutral-400 text-center mt-2 leading-normal">Cocido por completo, poco
              jugoso.</p>
            <div class="flex items-center justify-center gap-1 text-[9px] text-red-500 font-black mt-2.5">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24"
                   stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>8 - 9 MIN</span>
            </div>
          </div>

          <!-- Card 6: BIEN HECHO -->
          <div
              class="border border-red-950/25 bg-neutral-950/60 rounded-xl p-3 flex flex-col items-center hover:border-red-900/50 transition duration-300 w-full">
            <img
                :src="'/assets/img/meat-slice-bien-hecho.png'"
                class="w-full h-16 md:h-20 object-contain select-none pointer-events-none"
                alt="Bien Hecho"
            />
            <h4 class="text-xs font-black uppercase text-white tracking-widest text-center mt-3">Bien Hecho</h4>
            <div class="flex items-center justify-center gap-1.5 mt-1">
              <div class="h-[1px] w-6 bg-red-950/60"></div>
              <span class="text-red-600 text-[8px]">★</span>
              <div class="h-[1px] w-6 bg-red-950/60"></div>
            </div>
            <p class="text-[10px] text-neutral-400 text-center mt-2 leading-normal">Totalmente cocido, textura
              firme.</p>
            <div class="flex items-center justify-center gap-1 text-[9px] text-red-500 font-black mt-2.5">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24"
                   stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>9 - 10 MIN</span>
            </div>
          </div>

        </div>

      </div>

    </section>

    <!-- 4. SECCIÓN: EXPERIENCIA VAQUERO -->
    <section class="w-full bg-[#070707] py-16 px-6 border-t border-neutral-900/40 relative">
      <div class="w-full max-w-[1300px] mx-auto px-6">

        <!-- Tarjeta Premium Contenedora -->
        <div
            class="w-full border border-red-950/30 bg-neutral-950/40 rounded-3xl p-8 md:p-12 shadow-3xl backdrop-blur-sm relative overflow-hidden flex flex-col items-center">

          <!-- Insignia del Logo Circular de Vaquero -->
          <div
              class="w-12 h-12 rounded-full border border-red-900/40 bg-[#6a0d0d]/10 flex items-center justify-center mb-5 shadow-inner">
            <img :src="'/assets/vaquero.png'" class="w-7 h-7 object-contain opacity-80" alt="Vaquero Logo Badge"/>
          </div>

          <!-- Título Principal de la Experiencia -->
          <h3 class="text-xl md:text-3xl font-black tracking-wide font-serif text-center uppercase leading-tight">
            Vive la <span class="text-red-600">Experiencia</span> Vaquero
          </h3>

          <!-- Separador de Estrella Roja -->
          <div class="flex items-center justify-center gap-1.5 mt-3.5">
            <div class="h-[1px] w-6 bg-red-950"></div>
            <span class="text-red-600 text-[8px]">★</span>
            <div class="h-[1px] w-6 bg-red-950"></div>
          </div>

          <!-- Párrafo Descriptivo -->
          <p class="text-[10px] md:text-xs text-neutral-400 text-center max-w-[480px] mt-4 leading-relaxed">
            Más que carne. Es tradición, pasión y fuego en cada detalle.
          </p>

          <!-- Bloque de 3 Botones de Llamado a la Acción (CTA) -->
          <div
              class="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 mb-8 md:mb-12 w-full max-w-[620px]">

            <!-- Botón 1: Reservar (Sólido Rojo) -->
            <a
                href="https://wa.me/51994008658"
                target="_blank"
                class="w-full sm:w-auto bg-[#6a0d0d] hover:bg-red-800 border border-red-900/50 rounded-lg px-6 py-3 flex items-center justify-center gap-2.5 text-xs font-black uppercase text-white shadow-lg transition duration-300 whitespace-nowrap"
            >
              <!-- Icono de Teléfono/WhatsApp SVG -->
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"
                   stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
              </svg>
              <span>Reservar</span>
            </a>

            <!-- Botón 2: Nuestro Menú -->
            <button
                @click="isMenuOpen = true"
                class="w-full sm:w-auto bg-[#6a0d0d] hover:bg-red-800 border border-red-900/50 rounded-lg px-6 py-3 flex items-center justify-center gap-2.5 text-xs font-black uppercase text-white shadow-lg transition duration-300 whitespace-nowrap"
            >
              <!-- Icono de Menú de Libro SVG -->
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"
                   stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round"
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
              </svg>
              <span>Nuestro Menú</span>
            </button>

            <!-- Botón 3: Cómo Llegar -->
            <a
                href="https://maps.google.com/?q=Jr.+Alejandro+O.+Deustua+356,+El+Tambo,+Huancayo"
                target="_blank"
                class="w-full sm:w-auto bg-[#6a0d0d] hover:bg-red-800 border border-red-900/50 rounded-lg px-6 py-3 flex items-center justify-center gap-2.5 text-xs font-black uppercase text-white shadow-lg transition duration-300 whitespace-nowrap"
            >
              <!-- Icono de Pin de Ubicación SVG -->
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"
                   stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
              <span>Cómo Llegar</span>
            </a>

          </div>

          <!-- Imagen Superior de la Experiencia (Ajustada a 16:10 para no cortar los elementos) -->
          <div
              class="w-full max-w-[1000px] aspect-[16/10] border border-neutral-900/60 rounded-2xl flex items-center justify-center relative overflow-hidden mb-8 md:mb-12 shadow-2xl">
            <img
                :src="'/assets/img/parrilla-1.png'"
                class="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
                alt="Experiencia Vaquero Grill y Bebidas"
            />
            <!-- Ensalada (Ubicada a la izquierda, separada de la parrilla) -->
            <img
                :src="'/assets/img/ensalada.png'"
                class="absolute bottom-[4%] left-[2%] w-[26%] h-auto object-contain z-10 select-none pointer-events-none drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)]"
                alt="Ensalada Fresca"
            />
            <!-- Papas Fritas (Ubicadas a la derecha, separadas de la parrilla) -->
            <img
                :src="'/assets/img/papas.png'"
                class="absolute bottom-[4%] right-[6%] w-[27%] h-auto object-contain z-10 select-none pointer-events-none drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)]"
                alt="Papas Fritas"
            />

            <!-- Carnes sobre la Parrilla (Agrandadas y Centradas) -->
            <!-- Carne 2: Tira de carne rayada/cocida (izquierda de la rejilla) -->
            <img
                :src="'/assets/img/carne-2.png'"
                class="absolute left-[27%] top-[34%] w-[24%] h-auto object-contain z-10 select-none pointer-events-none drop-shadow-[0_10px_20px_rgba(0,0,0,0.95)]"
                alt="Bife de Vacio"
            />
            <!-- Carne 1: Tira de carne con hueso (centro de la rejilla) -->
            <img
                :src="'/assets/img/carne-1.png'"
                class="absolute left-[36%] top-[23%] w-[28%] h-auto object-contain z-10 select-none pointer-events-none drop-shadow-[0_10px_20px_rgba(0,0,0,0.95)]"
                alt="Asado de Tira con Hueso"
            />
            <!-- Carne 3: Chorizo artesanal (derecha de la rejilla) -->
            <img
                :src="'/assets/img/carne-3.png'"
                class="absolute left-[52%] top-[20%] w-[16%] h-auto object-contain z-10 select-none pointer-events-none drop-shadow-[0_10px_20px_rgba(0,0,0,0.95)]"
                alt="Chorizo Parrillero"
            />

            <!-- Sombra de ambiente para integrar con el fondo -->
            <div
                class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none z-20"></div>
          </div>

        </div>

      </div>
    </section>

    <!-- 5. SECCIÓN: GALERÍA DE CLIENTES (Carrusel Continuo Infinito) -->
    <section class="w-full bg-[#070707] py-16 border-t border-neutral-900/40 relative overflow-hidden">

      <!-- Título de la Sección -->
      <div class="text-center mb-10 px-6">
        <span class="text-red-500 font-bold uppercase tracking-[0.25em] text-[9px] block mb-2">Comunidad Vaquero</span>
        <h3 class="text-2xl md:text-3xl font-black uppercase text-white font-serif tracking-wider">
          Nuestros <span class="text-red-600">Clientes</span>
        </h3>
        <div class="flex items-center justify-center gap-1.5 mt-3">
          <div class="h-[1px] w-6 bg-red-950/60"></div>
          <span class="text-red-600 text-[8px]">★</span>
          <div class="h-[1px] w-6 bg-red-950/60"></div>
        </div>
      </div>

      <!-- Contenedor del Carrusel Marquee con Pause on Hover -->
      <div class="w-full overflow-hidden relative py-4 hover-pause">

        <!-- Gradientes laterales de desvanecimiento para un efecto ultra-premium -->
        <div
            class="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-[#070707] to-transparent z-10 pointer-events-none"></div>
        <div
            class="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-[#070707] to-transparent z-10 pointer-events-none"></div>

        <!-- Fila de imágenes con animación infinita -->
        <div class="flex w-[200%] md:w-[200%] animate-marquee">

          <!-- Primer grupo de 6 imágenes -->
          <div class="flex justify-around w-1/2 flex-shrink-0">
            <div v-for="i in 6" :key="'g1-' + i"
                 class="mx-3 flex-shrink-0 group relative overflow-hidden rounded-2xl border border-neutral-900 bg-neutral-950 shadow-xl transition duration-300 hover:border-red-900/40">
              <img
                  :src="`/assets/clientes/cliente-${i}.jpg`"
                  class="w-[200px] md:w-[280px] aspect-[4/3] object-cover transition duration-500 group-hover:scale-105 select-none pointer-events-none"
                  :alt="`Cliente Vaquero ${i}`"
              />
              <div
                  class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex items-end justify-center pb-4">
                <span class="text-[9px] font-black uppercase tracking-widest text-red-500 flex items-center gap-1">
                  ❤️ Experiencia Vaquero
                </span>
              </div>
            </div>
          </div>

          <!-- Segundo grupo idéntico para loop infinito fluido -->
          <div class="flex justify-around w-1/2 flex-shrink-0">
            <div v-for="i in 6" :key="'g2-' + i"
                 class="mx-3 flex-shrink-0 group relative overflow-hidden rounded-2xl border border-neutral-900 bg-neutral-950 shadow-xl transition duration-300 hover:border-red-900/40">
              <img
                  :src="`/assets/clientes/cliente-${i}.jpg`"
                  class="w-[200px] md:w-[280px] aspect-[4/3] object-cover transition duration-500 group-hover:scale-105 select-none pointer-events-none"
                  :alt="`Cliente Vaquero ${i}`"
              />
              <div
                  class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex items-end justify-center pb-4">
                <span class="text-[9px] font-black uppercase tracking-widest text-red-500 flex items-center gap-1">
                  ❤️ Experiencia Vaquero
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </section>

    <!-- 6. SECCIÓN: UBICACIÓN Y CONTACTO (Mapa) -->
    <section class="w-full bg-[#070707] py-16 px-6 border-t border-neutral-900/40 relative">
      <div class="w-full max-w-[1300px] mx-auto px-6">

        <div class="grid grid-cols-1 lg:grid-cols-5 gap-12 items-center">

          <!-- Columna 1 (2/5): Información de la Casa Vaquero -->
          <div class="lg:col-span-2 flex flex-col items-start text-left">
            <span class="text-red-500 font-bold uppercase tracking-[0.25em] text-[9px] mb-2">Visítanos</span>
            <h3 class="text-2xl md:text-3xl font-black uppercase text-white font-serif tracking-wider leading-tight">
              ¿Cómo <span class="text-red-600">Llegar</span>?
            </h3>

            <div class="flex items-center gap-1.5 mt-3.5 mb-6">
              <div class="h-[1px] w-6 bg-red-950/60"></div>
              <span class="text-red-600 text-[8px]">★</span>
              <div class="h-[1px] w-6 bg-red-950/60"></div>
            </div>

            <!-- Datos de Contacto/Ubicación -->
            <div class="space-y-6 w-full">
              <!-- Dirección -->
              <div class="flex items-start gap-4">
                <div
                    class="w-8 h-8 rounded-full bg-red-950/20 border border-red-900/30 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24"
                       stroke="currentColor" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round"
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                  </svg>
                </div>
                <div>
                  <h4 class="text-[10px] font-black uppercase text-neutral-500 tracking-widest">Nuestra Dirección</h4>
                  <p class="text-xs text-white font-bold mt-1">Jr. Alejandro O. Deustua 356</p>
                  <p class="text-[10px] text-neutral-400">Huancayo, Peru, 12001</p>
                </div>
              </div>

              <!-- Horarios -->
              <div class="flex items-start gap-4">
                <div
                    class="w-8 h-8 rounded-full bg-red-950/20 border border-red-900/30 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24"
                       stroke="currentColor" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round"
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </div>
                <div>
                  <h4 class="text-[10px] font-black uppercase text-neutral-500 tracking-widest">Horarios de
                    Atención</h4>
                  <p class="text-xs text-white font-bold mt-1">Martes a Domingo</p>
                  <p class="text-[10px] text-neutral-400">12:00 PM - 10:00 PM</p>
                </div>
              </div>

              <!-- Teléfono -->
              <div class="flex items-start gap-4">
                <div
                    class="w-8 h-8 rounded-full bg-red-950/20 border border-red-900/30 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24"
                       stroke="currentColor" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round"
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                </div>
                <div>
                  <h4 class="text-[10px] font-black uppercase text-neutral-500 tracking-widest">Reservas / Delivery</h4>
                  <p class="text-xs text-white font-bold mt-1">+51 994 008 658</p>
                  <p class="text-[10px] text-neutral-400">WhatsApp activo</p>
                </div>
              </div>
            </div>

            <!-- Botón de apertura directa -->
            <a
                href="https://maps.google.com/?q=Jr.+Alejandro+O.+Deustua+356,+El+Tambo,+Huancayo"
                target="_blank"
                class="inline-flex items-center gap-2 bg-[#6a0d0d] hover:bg-red-800 border border-red-900/50 rounded-lg px-5 py-2.5 text-[10px] font-black uppercase text-white shadow-lg transition duration-300 mt-8"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24"
                   stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round"
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
              </svg>
              <span>Abrir en Google Maps</span>
            </a>

          </div>

          <!-- Columna 2 (3/5): Mapa Interactivo Premium con Filtro Oscuro -->
          <div
              class="lg:col-span-3 w-full h-[320px] md:h-[420px] border border-red-950/30 bg-neutral-950/40 rounded-3xl p-2 shadow-2xl relative">
            <iframe
                src="https://maps.google.com/maps?q=Jr.%20Alejandro%20O.%20Deustua%20356,%20El%20Tambo,%20Huancayo&t=&z=17&ie=UTF8&iwloc=&output=embed"
                class="w-full h-full rounded-2xl select-none"
                style="border: 0; filter: invert(90%) hue-rotate(180deg) grayscale(100%) contrast(120%);"
                allowfullscreen="true"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>

        </div>

      </div>
    </section>

    <!-- 7. PIE DE PÁGINA (Footer Mejorado con Contraste y Línea de Fuego) -->
    <footer
        class="w-full bg-[#0c0c0c] py-10 px-6 border-t border-red-900/35 relative text-neutral-400 shadow-[0_-8px_30px_rgba(106,13,13,0.06)]">
      <div class="w-full max-w-[1300px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">

        <!-- Izquierda: Logo y Copyright -->
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-full bg-[#6a0d0d]/10 border border-red-900/35 flex items-center justify-center">
            <img :src="'/assets/vaquero.png'" class="w-4.5 h-4.5 object-contain opacity-75" alt="Homero Logo Footer"/>
          </div>
          <span class="text-[10px] uppercase tracking-widest font-black text-neutral-300">
            © 2026 Homero Parrilla
          </span>
        </div>

        <!-- Centro: Eslogan de la Marca -->
        <div class="text-[10px] text-neutral-400 text-center font-medium md:max-w-xs leading-relaxed italic">
          "Tradición, pasión y fuego en cada detalle." <span class="text-neutral-500 not-italic block mt-0.5">Huancayo, Perú.</span>
        </div>

        <!-- Derecha: Redes Sociales -->
        <div class="flex items-center gap-4 text-[10px] font-black uppercase tracking-wider text-neutral-300">
          <a href="https://instagram.com" target="_blank"
             class="hover:text-red-500 transition duration-200">Instagram</a>
          <span class="text-red-900/40">/</span>
          <a href="https://facebook.com" target="_blank" class="hover:text-red-500 transition duration-200">Facebook</a>
          <span class="text-red-900/40">/</span>
          <a href="https://wa.me/51994008658" target="_blank" class="hover:text-red-500 transition duration-200">WhatsApp</a>
        </div>

      </div>
    </footer>

    <!-- MODAL DEL MENÚ CARTA -->
    <Transition name="fade">
      <div
          v-if="isMenuOpen"
          class="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 md:p-8 backdrop-blur-md"
          @click="isMenuOpen = false"
      >
        <!-- Botón Cerrar (Esquina superior derecha) -->
        <button
            class="absolute top-4 right-4 text-white hover:text-red-500 transition duration-200 z-50 bg-black/40 hover:bg-black/60 rounded-full p-2.5"
            @click.stop="isMenuOpen = false"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"
               stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>

        <!-- Contenedor del Menú (Ajustado para caber completo en pantalla sin scroll) -->
        <div
            class="relative max-w-[95vw] max-h-[85vh] overflow-hidden rounded-xl shadow-3xl border border-neutral-800/40 bg-neutral-950 flex justify-center items-center"
            @click.stop
        >
          <img
              :src="'/assets/img/menu.jpg'"
              class="max-w-full max-h-[85vh] object-contain rounded-xl select-none pointer-events-none"
              alt="Carta Vaquero Menu"
          />
        </div>
      </div>
    </Transition>

    <!-- LOADING-->
    <Loading
        :visible="loading"
        logo-src="/assets/vaquero.png"
        text="Encendiendo la parrilla…"
    />
  </div>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes marquee {
  0% {
    transform: translate3d(0, 0, 0);
  }
  100% {
    transform: translate3d(-50%, 0, 0);
  }
}

.animate-marquee {
  animation: marquee 35s linear infinite;
}

.hover-pause:hover .animate-marquee {
  animation-play-state: paused;
}
</style>
