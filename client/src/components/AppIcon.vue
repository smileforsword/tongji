<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="icon"
  >
    <path v-for="(d, i) in paths" :key="i" :d="d" />
    <template v-for="(c, i) in circles" :key="`c${i}`">
      <circle :cx="c.cx" :cy="c.cy" :r="c.r" />
    </template>
    <template v-for="(r, i) in rects" :key="`r${i}`">
      <rect :x="r.x" :y="r.y" :width="r.w" :height="r.h" :rx="r.rx" />
    </template>
    <template v-for="(l, i) in lines" :key="`l${i}`">
      <line :x1="l.x1" :y1="l.y1" :x2="l.x2" :y2="l.y2" />
    </template>
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 20 },
  strokeWidth: { type: [Number, String], default: 1.8 }
})

// 基于 Lucide / Feather 风格的描边图标库
const ICONS = {
  dashboard: { paths: [], rects: [
    { x: 3, y: 3, w: 7, h: 9, rx: 1.5 },
    { x: 14, y: 3, w: 7, h: 5, rx: 1.5 },
    { x: 14, y: 12, w: 7, h: 9, rx: 1.5 },
    { x: 3, y: 16, w: 7, h: 5, rx: 1.5 }
  ] },
  sites: { paths: ['M3 9h18', 'M9 21V9'], rects: [{ x: 3, y: 4, w: 18, h: 17, rx: 2 }] },
  globe: { paths: ['M2 12h20', 'M12 2a15 15 0 0 1 0 20', 'M12 2a15 15 0 0 0 0 20'], circles: [{ cx: 12, cy: 12, r: 10 }] },
  compass: { paths: ['M16.2 7.8l-2.9 6.4-6.4 2.9 2.9-6.4 6.4-2.9z'], circles: [{ cx: 12, cy: 12, r: 10 }] },
  link: { paths: ['M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7', 'M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7'] },
  users: { paths: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'], circles: [{ cx: 9, cy: 7, r: 4 }] },
  user: { paths: ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'], circles: [{ cx: 12, cy: 7, r: 4 }] },
  chart: { paths: ['M3 3v18h18'], lines: [
    { x1: 7, y1: 16, x2: 7, y2: 11 },
    { x1: 12, y1: 16, x2: 12, y2: 7 },
    { x1: 17, y1: 16, x2: 17, y2: 13 }
  ] },
  trending: { paths: ['M3 17l6-6 4 4 8-8'], lines: [{ x1: 21, y1: 7, x2: 21, y2: 11 }, { x1: 21, y1: 7, x2: 17, y2: 7 }] },
  activity: { paths: ['M22 12h-4l-3 9L9 3l-3 9H2'] },
  clock: { paths: ['M12 6v6l4 2'], circles: [{ cx: 12, cy: 12, r: 10 }] },
  check: { paths: ['M20 6L9 17l-5-5'] },
  'check-circle': { paths: ['M22 11.08V12a10 10 0 1 1-5.93-9.14', 'M22 4L12 14.01l-3-3'] },
  x: { paths: ['M18 6L6 18', 'M6 6l12 12'] },
  hourglass: { paths: ['M5 22h14', 'M5 2h14', 'M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22', 'M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2'] },
  lock: { paths: ['M7 11V7a5 5 0 0 1 10 0v4'], rects: [{ x: 3, y: 11, w: 18, h: 11, rx: 2 }] },
  unlock: { paths: ['M7 11V7a5 5 0 0 1 9.9-1'], rects: [{ x: 3, y: 11, w: 18, h: 11, rx: 2 }] },
  key: { paths: ['M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3'], circles: [] },
  trash: { paths: ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'], lines: [{ x1: 10, y1: 11, x2: 10, y2: 17 }, { x1: 14, y1: 11, x2: 14, y2: 17 }] },
  edit: { paths: ['M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7', 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z'] },
  menu: { paths: [], lines: [{ x1: 3, y1: 6, x2: 21, y2: 6 }, { x1: 3, y1: 12, x2: 21, y2: 12 }, { x1: 3, y1: 18, x2: 21, y2: 18 }] },
  logout: { paths: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'] },
  server: { paths: ['M6 6h.01', 'M6 18h.01'], rects: [{ x: 2, y: 2, w: 20, h: 8, rx: 2 }, { x: 2, y: 14, w: 20, h: 8, rx: 2 }] },
  cpu: { paths: ['M9 9h6v6H9z', 'M9 2v2', 'M15 2v2', 'M9 20v2', 'M15 20v2', 'M2 9h2', 'M2 15h2', 'M20 9h2', 'M20 15h2'], rects: [{ x: 4, y: 4, w: 16, h: 16, rx: 2 }] },
  spark: { paths: ['M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z'] }
}

const current = computed(() => ICONS[props.name] || ICONS.activity)
const paths = computed(() => current.value.paths || [])
const circles = computed(() => current.value.circles || [])
const rects = computed(() => current.value.rects || [])
const lines = computed(() => current.value.lines || [])
</script>

<style scoped>
.icon {
  display: inline-block;
  flex-shrink: 0;
  vertical-align: middle;
}
</style>
