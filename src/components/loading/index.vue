<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  visible?: boolean
  logoSrc?: string
  text?: string
}

interface AshParticle {
  id: number
  kind: 'ash' | 'ember'
  left: string
  bottom: string
  size: string
  duration: string
  delay: string
  driftX: string
  driftY: string
  rotation: string
  opacity: string
}

withDefaults(defineProps<Props>(), {
  visible: true,
  logoSrc: '/images/vaquero.png',
  text: 'Encendiendo la parrilla…',
})

const particles = computed<AshParticle[]>(() =>
    Array.from({ length: 38 }, (_, index) => {
      const ember = index % 7 === 0 || index % 11 === 0

      return {
        id: index,
        kind: ember ? 'ember' : 'ash',
        left: `${12 + ((index * 47) % 77)}%`,
        bottom: `${5 + ((index * 19) % 27)}%`,
        size: `${
            ember
                ? 1.5 + ((index * 3) % 3)
                : 1 + ((index * 5) % 4)
        }px`,
        duration: `${3.6 + ((index * 29) % 38) / 10}s`,
        delay: `${-((index * 0.43) % 7)}s`,
        driftX: `${-55 + ((index * 31) % 110)}px`,
        driftY: `-${105 + ((index * 23) % 145)}px`,
        rotation: `${160 + ((index * 37) % 420)}deg`,
        opacity: `${0.25 + ((index * 13) % 55) / 100}`,
      }
    }),
)
</script>

<template>
  <Transition name="loader-fade">
    <div
        v-if="visible"
        class="vaquero-loader"
        role="status"
        aria-live="polite"
    >
      <div class="loader-stage">
        <div class="logo-glow" aria-hidden="true"></div>

        <div class="smoke" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
        </div>

        <img
            class="vaquero-logo"
            :src="logoSrc"
            alt="Vaquero Bar de Carnes"
        />

        <div class="particles" aria-hidden="true">
          <i
              v-for="particle in particles"
              :key="particle.id"
              class="particle"
              :class="`particle--${particle.kind}`"
              :style="{
              '--left': particle.left,
              '--bottom': particle.bottom,
              '--size': particle.size,
              '--duration': particle.duration,
              '--delay': particle.delay,
              '--drift-x': particle.driftX,
              '--drift-y': particle.driftY,
              '--rotation': particle.rotation,
              '--opacity': particle.opacity,
            }"
          ></i>
        </div>
      </div>

      <p class="loader-text">
        {{ text }}
      </p>

      <span class="sr-only">Cargando</span>
    </div>
  </Transition>
</template>

<style scoped>
.vaquero-loader {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: grid;
  place-content: center;
  justify-items: center;
  overflow: hidden;
  background:
      radial-gradient(
          circle at 50% 54%,
          rgba(107, 18, 0, 0.25),
          transparent 32%
      ),
      #050403;
}

.loader-stage {
  position: relative;
  width: min(60vw, 260px);
  display: grid;
  place-items: center;
  isolation: isolate;
}

.vaquero-logo {
  position: relative;
  z-index: 3;
  width: 100%;
  height: auto;
  object-fit: contain;
  animation: logo-ignite 1.1s cubic-bezier(.2, .8, .2, 1) both;
  filter: drop-shadow(
      0 0 5px rgba(255, 200, 94, 0.25)
  );
}

.logo-glow {
  position: absolute;
  z-index: 1;
  inset: 23% 13% 6%;
  border-radius: 50%;
  background: radial-gradient(
      circle,
      rgba(255, 116, 0, 0.25),
      transparent 68%
  );
  filter: blur(22px);
  animation: glow-pulse 1.25s ease-in-out infinite alternate;
}

.smoke {
  position: absolute;
  z-index: 2;
  inset: 35% 18% 12%;
  pointer-events: none;
}

.smoke i {
  position: absolute;
  left: 34%;
  bottom: 4%;
  width: 42%;
  height: 42%;
  border-radius: 50%;
  background: rgba(164, 151, 138, 0.08);
  filter: blur(20px);
  animation: smoke-drift 6.5s ease-in-out infinite;
}

.smoke i:nth-child(2) {
  left: 15%;
  animation-delay: -2.1s;
  animation-duration: 8s;
}

.smoke i:nth-child(3) {
  left: 48%;
  animation-delay: -4.4s;
  animation-duration: 7.2s;
}

.particles {
  position: absolute;
  z-index: 5;
  inset: 17% 7% 8%;
  overflow: hidden;
  pointer-events: none;
  mask-image: linear-gradient(
      to top,
      #000 0 72%,
      transparent 100%
  );
}

.particle {
  --left: 50%;
  --bottom: 10%;
  --size: 3px;
  --duration: 5s;
  --delay: 0s;
  --drift-x: 20px;
  --drift-y: -180px;
  --rotation: 360deg;
  --opacity: 0.6;

  position: absolute;
  left: var(--left);
  bottom: var(--bottom);
  width: var(--size);
  height: var(--size);
  border-radius: 45% 55% 60% 40%;
  opacity: 0;
  animation:
      particle-rise var(--duration)
      ease-out var(--delay) infinite;
}

.particle--ash {
  background: #a79e91;
  box-shadow:
      0 0 2px rgba(210, 199, 184, 0.18);
}

.particle--ember {
  border-radius: 50%;
  background: #ff6a00;
  box-shadow:
      0 0 5px #ff3d00,
      0 0 9px rgba(255, 117, 0, 0.6);
}

.loader-text {
  margin: 0.75rem 0 0;
  color: #f4e8d7;
  font: 600 0.8rem/1.2 system-ui, sans-serif;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  animation:
      text-pulse 1.1s ease-in-out infinite alternate;
}

.loader-fade-enter-active,
.loader-fade-leave-active {
  transition:
      opacity 0.55s ease,
      filter 0.55s ease;
}

.loader-fade-enter-from,
.loader-fade-leave-to {
  opacity: 0;
  filter: blur(9px);
}

@keyframes logo-ignite {
  0% {
    opacity: 0;
    transform: scale(0.9);
    filter: brightness(0.15);
  }

  55% {
    opacity: 1;
    filter: brightness(0.65) sepia(0.35);
  }

  100% {
    transform: scale(1);
    filter:
        brightness(1)
        drop-shadow(
            0 0 5px rgba(255, 200, 94, 0.25)
        );
  }
}

@keyframes particle-rise {
  0% {
    opacity: 0;
    transform:
        translate3d(0, 10px, 0)
        rotate(0);
  }

  15% {
    opacity: var(--opacity);
  }

  68% {
    opacity: 0.35;
  }

  100% {
    opacity: 0;
    transform:
        translate3d(
            var(--drift-x),
            var(--drift-y),
            0
        )
        rotate(var(--rotation));
  }
}

@keyframes smoke-drift {
  0% {
    opacity: 0;
    transform:
        translate3d(-12px, 20px, 0)
        scale(0.75);
  }

  35% {
    opacity: 0.7;
  }

  100% {
    opacity: 0;
    transform:
        translate3d(28px, -105px, 0)
        scale(1.65);
  }
}

@keyframes glow-pulse {
  from {
    opacity: 0.45;
    transform: scale(0.94);
  }

  to {
    opacity: 1;
    transform: scale(1.08);
  }
}

@keyframes text-pulse {
  from {
    opacity: 0.45;
  }

  to {
    opacity: 1;
  }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (prefers-reduced-motion: reduce) {
  .vaquero-logo,
  .logo-glow,
  .particle,
  .smoke i,
  .loader-text {
    animation: none;
  }
}
</style>