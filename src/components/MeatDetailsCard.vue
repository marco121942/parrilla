<script setup lang="ts">
import { type MeatCut } from '@/data/Cut.ts';

defineProps<{
  activeCut: MeatCut;
}>();

defineEmits<{
  (e: 'loaded'): void;
}>();
</script>

<template>
  <div class="w-full border border-red-950 bg-neutral-950/80 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-5 gap-6 relative shadow-2xl backdrop-blur-sm">
    
    <!-- LADO IZQUIERDO: DETALLES DE LA CARNE -->
    <div class="w-full md:col-span-3 flex flex-col justify-between h-full space-y-6">
      
      <div>
        <!-- Título principal -->
        <h2 class="text-3xl md:text-4xl font-black text-white uppercase tracking-wide font-serif relative">
          <span class="text-red-600">{{ activeCut.nameRed }}</span>{{ activeCut.nameWhite }}
        </h2>
        
        <!-- Línea decorativa con estrella (como en el diseño) -->
        <div class="flex items-center gap-1.5 mt-1">
          <div class="h-[1px] w-8 bg-red-800/80"></div>
          <span class="text-red-600 text-[10px]">★</span>
          <div class="h-[1px] w-8 bg-red-800/80"></div>
        </div>

        <!-- Descripción -->
        <p class="text-neutral-400 text-xs md:text-sm leading-relaxed mt-3 max-w-[95%]">
          {{ activeCut.description }}
        </p>
      </div>

      <!-- Especificaciones de Peso y Precio -->
      <div class="space-y-2">
        <!-- Peso aprox -->
        <div class="flex items-center gap-2">
          <div class="w-10 h-10 rounded-lg bg-red-950/50 flex items-center justify-center text-red-500 border border-red-900/50">
            <!-- Icono de Báscula SVG -->
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
            </svg>
          </div>
          <div>
            <div class="text-[10px] uppercase tracking-wider text-red-500 font-black">Peso Aprox.</div>
            <div class="text-white text-base font-bold">{{ activeCut.weight }}</div>
          </div>
        </div>

        <!-- Precio -->
        <div class="leading-tight">
          <div class="text-[10px] uppercase tracking-wider text-red-500 font-bold">Precio</div>
          <div class="flex items-baseline gap-0.5">
            <span class="text-xs text-red-600 font-black">S/</span>
            <span class="text-3xl font-black text-white tracking-tight">{{ activeCut.price }}</span>
            <span class="text-xs text-neutral-500 font-medium ml-1">POR KG</span>
          </div>
        </div>
      </div>

    </div>

    <!-- LADO DERECHO: VISOR 3D -->
    <div class="w-full md:col-span-2 aspect-square relative flex items-center justify-center overflow-hidden rounded-xl border border-neutral-900/60 shadow-2xl bg-black self-center">
      
      <!-- Fondo de plato de piedra caliente -->
      <img 
        :src="'/assets/fondo-2.png'"
        class="absolute inset-0 w-full h-full object-cover opacity-95 select-none pointer-events-none z-0" 
        alt="Fondo plato modelo 3D" 
      />

      <!-- ANCLA PARA EL MODELO 3D FLOTANTE (Se posiciona mediante scroll) -->
      <div id="3d-card-anchor" class="w-full h-full relative z-10"></div>

    </div>

  </div>
</template>
