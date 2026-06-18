<template>
  <div class="w-full py-6 md:py-8 border-b border-slate-900 bg-dark-950/20 backdrop-blur-md sticky top-0 z-30">
    <div class="container mx-auto px-4">
      <!-- Flex wrapping container that layout-adapts beautifully on all screen widths -->
      <div class="flex flex-wrap items-center justify-center gap-2.5 md:gap-3">
        <button
          v-for="cat in categories"
          :key="cat.value"
          @click="$emit('select', cat)"
          class="flex items-center gap-2.5 px-4 md:px-5 py-2.5 md:py-3 rounded-full text-xs md:text-sm font-semibold tracking-wide transition-all duration-300"
          :class="[
            activeCategory.value === cat.value
              ? 'bg-gradient-to-r from-brand-600 to-violet-600 text-white shadow-lg shadow-brand-600/30 scale-105 border border-brand-500/30'
              : 'bg-dark-900/40 hover:bg-dark-800/60 text-slate-300 hover:text-white border border-slate-800/80 hover:border-slate-700 active:scale-95'
          ]"
        >
          <!-- Dynamic Icons based on category value -->
          <component 
            :is="getIcon(cat.value)" 
            class="w-3.5 h-3.5 md:w-4 md:h-4 transition-transform duration-300"
            :class="activeCategory.value === cat.value ? 'rotate-3 scale-110' : 'group-hover:scale-110'"
          />
          {{ cat.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { 
  Compass, 
  Trees, 
  Mountain, 
  Palmtree, 
  Sparkles, 
  Landmark 
} from '@lucide/vue'

// Define props and emits
defineProps({
  categories: {
    type: Array,
    required: true
  },
  activeCategory: {
    type: Object,
    required: true
  }
})

defineEmits(['select'])

// Get the corresponding icon component for each category
function getIcon(categoryValue) {
  switch (categoryValue) {
    case 'Category:Landscapes':
      return Compass
    case 'Category:Forests':
      return Trees
    case 'Category:Mountains':
      return Mountain
    case 'Category:Beaches':
      return Palmtree
    case 'Category:Space':
      return Sparkles
    case 'Category:Architecture':
      return Landmark
    default:
      return Compass
  }
}
</script>

<style scoped>
/* Scoped styles kept clean since we now use natural flex wrap responsiveness */
</style>
