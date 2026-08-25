<script setup lang="ts">
import {
  Background,
  Foreground,
  Asado,
  Bife,
  Entrana,
  Matambre,
  Picana,
  Ribeye,
  TBone,
  Tomahawk,
  Vacio
} from '@/components/cown/parts/index.ts';

defineProps<{
  activeCutId: string;
}>();

defineEmits<{
  (e: 'select-cut', id: string): void;
}>();
</script>

<template>
  <svg
      class="w-full h-full object-contain pointer-events-auto"
      xmlns="http://www.w3.org/2000/svg"
      xmlns:xlink="http://www.w3.org/1999/xlink"
      viewBox="0 0 1280 832"
      xmlns:c2pa="http://c2pa.org/manifest"
  >
    <Background/>

    <Tomahawk :active="activeCutId === 'tomahawk'" @select="$emit('select-cut', 'tomahawk')"/>
    <Vacio :active="activeCutId === 'vacio'" @select="$emit('select-cut', 'vacio')"/>
    <Bife :active="activeCutId === 'bife'" @select="$emit('select-cut', 'bife')"/>
    <TBone :active="activeCutId === 't_bone'" @select="$emit('select-cut', 't_bone')"/>
    <Asado :active="activeCutId === 'asado_tira'" @select="$emit('select-cut', 'asado_tira')"/>
    <Ribeye :active="activeCutId === 'ribeye'" @select="$emit('select-cut', 'ribeye')"/>
    <Matambre :active="activeCutId === 'matambre'" @select="$emit('select-cut', 'matambre')"/>
    <Picana :active="activeCutId === 'picana'" @select="$emit('select-cut', 'picana')"/>
    <Entrana :active="activeCutId === 'entrana'" @select="$emit('select-cut', 'entrana')"/>

    <Foreground/>
  </svg>
</template>

<style>
/* Estilos globales compartidos para evitar duplicación en los minicomponentes */
.cut-region-path {
  cursor: pointer;
  transition: fill 0.22s ease-in-out;
}

/* Efecto hover: Cambia al rojo carmesí exacto de la picaña (#9b2226) */
.cut-region-path:hover {
  fill: #9b2226 !important;
}

/* Estado activo/seleccionado: Mantiene el rojo carmesí exacto */
.cut-region-path-active {
  fill: #9b2226 !important;
}
</style>
