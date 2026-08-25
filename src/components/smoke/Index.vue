<script setup lang="ts">
</script>

<template>
  <div class="side-smoke" aria-hidden="true">
    <!-- Humo izquierdo -->
    <div class="smoke-side smoke-side--left">
      <span class="smoke smoke--1"></span>
      <span class="smoke smoke--2"></span>
      <span class="smoke smoke--3"></span>
      <span class="smoke smoke--4"></span>
      <span class="smoke smoke--5"></span>

      <span class="ember ember--1"></span>
      <span class="ember ember--2"></span>
    </div>

    <!-- Humo derecho -->
    <div class="smoke-side smoke-side--right">
      <span class="smoke smoke--1"></span>
      <span class="smoke smoke--2"></span>
      <span class="smoke smoke--3"></span>
      <span class="smoke smoke--4"></span>
      <span class="smoke smoke--5"></span>

      <span class="ember ember--1"></span>
      <span class="ember ember--2"></span>
    </div>
  </div>
</template>

<style scoped>
.side-smoke {
  position: fixed;
  inset: 0;
  z-index: 30;
  overflow: hidden;
  pointer-events: none;
}

.smoke-side {
  position: absolute;
  top: 0;
  bottom: 0;

  /* Ancho de los espacios laterales */
  width: max(260px, calc((100vw - 1300px) / 2 + 130px));

  overflow: hidden;
}

.smoke-side--left {
  left: 0;

  -webkit-mask-image: linear-gradient(
      to right,
      #000 0%,
      #000 45%,
      transparent 100%
  );

  mask-image: linear-gradient(
      to right,
      #000 0%,
      #000 45%,
      transparent 100%
  );
}

.smoke-side--right {
  right: 0;
  transform: scaleX(-1);

  -webkit-mask-image: linear-gradient(
      to right,
      #000 0%,
      #000 45%,
      transparent 100%
  );

  mask-image: linear-gradient(
      to right,
      #000 0%,
      #000 45%,
      transparent 100%
  );
}

.smoke {
  position: absolute;
  bottom: -300px;
  left: 0;

  width: 380px;
  height: 380px;
  border-radius: 50%;

  background: radial-gradient(
      circle at center,
      rgba(210, 210, 210, 0.65) 0%,
      rgba(150, 150, 150, 0.45) 24%,
      rgba(85, 85, 85, 0.3) 48%,
      rgba(40, 40, 40, 0.12) 65%,
      transparent 76%
  );

  filter: blur(32px);
  opacity: 0;

  animation: smoke-rise 16s linear infinite;
  will-change: transform, opacity;
}

.smoke--1 {
  left: -130px;
  width: 420px;
  height: 420px;
  animation-delay: 0s;
}

.smoke--2 {
  left: 20px;
  width: 340px;
  height: 340px;
  animation-delay: -3s;
  animation-duration: 19s;
}

.smoke--3 {
  left: -80px;
  width: 480px;
  height: 480px;
  animation-delay: -7s;
  animation-duration: 22s;
}

.smoke--4 {
  left: 70px;
  width: 300px;
  height: 300px;
  animation-delay: -10s;
  animation-duration: 17s;
}

.smoke--5 {
  left: -150px;
  width: 450px;
  height: 450px;
  animation-delay: -14s;
  animation-duration: 24s;
}

/* Resplandor rojo inferior */
.ember {
  position: absolute;
  bottom: -100px;
  left: -80px;

  width: 330px;
  height: 330px;
  border-radius: 50%;

  background: radial-gradient(
      circle,
      rgba(210, 20, 15, 0.3) 0%,
      rgba(120, 8, 8, 0.18) 38%,
      transparent 72%
  );

  filter: blur(45px);
  animation: ember-pulse 4s ease-in-out infinite alternate;
}

.ember--2 {
  left: 80px;
  bottom: 30%;
  width: 220px;
  height: 220px;
  opacity: 0.5;
  animation-delay: -2s;
}

@keyframes smoke-rise {
  0% {
    transform: translate3d(-25px, 180px, 0) scale(0.65);
    opacity: 0;
  }

  10% {
    opacity: 0.65;
  }

  35% {
    transform: translate3d(40px, -25vh, 0) scale(1);
    opacity: 0.55;
  }

  65% {
    transform: translate3d(-15px, -65vh, 0) scale(1.25);
    opacity: 0.4;
  }

  100% {
    transform: translate3d(55px, -125vh, 0) scale(1.55);
    opacity: 0;
  }
}

@keyframes ember-pulse {
  from {
    opacity: 0.25;
    transform: scale(0.85);
  }

  to {
    opacity: 0.65;
    transform: scale(1.15);
  }
}

/* Ocultar cuando ya no existen espacios laterales */
@media (max-width: 1399px) {
  .side-smoke {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .smoke,
  .ember {
    animation: none;
  }

  .smoke {
    opacity: 0.3;
    transform: translateY(-40vh);
  }
}
</style>