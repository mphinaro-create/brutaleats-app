<!-- One small picture for each restaurant category -->
<script>
export default {
  props: { category: { type: String, default: 'other' } },
};
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <!-- rice bowl with steam -->
    <template v-if="category === 'khmer'">
      <path d="M3 12h18a9 8 0 0 1-6 7.5V21H9v-1.5A9 8 0 0 1 3 12z" />
      <path d="M8 8.5c-1-1.5 1-2.5 0-4M12 8.5c-1-1.5 1-2.5 0-4M16 8.5c-1-1.5 1-2.5 0-4" />
    </template>
    <!-- noodles and chopsticks -->
    <template v-else-if="category === 'chinese'">
      <path d="M3 12h18a9 8 0 0 1-6 7.5V21H9v-1.5A9 8 0 0 1 3 12z" />
      <path d="M7 12V5M10 12V4.5M4 6l17-4M4 8.5l17-2" />
    </template>
    <!-- burger -->
    <template v-else-if="category === 'fast-food'">
      <path d="M4 10a8 6 0 0 1 16 0zM4 17h16v1a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
      <path d="M3 13.5c1.5 0 1.5 1 3 1s1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1" />
    </template>
    <!-- cup with a straw -->
    <template v-else-if="category === 'drinks'">
      <path d="M6 8h12l-1.5 13h-9zM4.5 8h15M12 8l1.5-6H17M7 14h10" />
    </template>
    <!-- fork and knife -->
    <template v-else>
      <path d="M8 3v18M5 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.5 1.5-3.5 5-3.5 10H17" />
    </template>
  </svg>
</template>
