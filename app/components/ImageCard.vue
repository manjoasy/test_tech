<template>
  <div class="group relative flex flex-col rounded-2xl overflow-hidden glass-card transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand-500/10 hover:border-brand-500/30">
    <!-- Image Wrapper with aspect ratio and overflow-hidden -->
    <div class="relative w-full aspect-[4/3] bg-dark-900 overflow-hidden">
      <!-- Loading Skeleton (Shimmer) -->
      <div 
        v-if="imageLoading" 
        class="absolute inset-0 shimmer-bg z-10 flex items-center justify-center"
      >
        <ImageIcon class="w-8 h-8 text-slate-700 animate-pulse" />
      </div>

      <!-- Main Thumbnail Image -->
      <img
        :src="image.thumbnailUrl"
        :alt="image.title"
        @load="onImageLoaded"
        class="w-full h-full object-cover transition-transform duration-700 ease-out"
        :class="[
          imageLoading ? 'opacity-0 scale-95' : 'opacity-100 scale-100',
          'group-hover:scale-105'
        ]"
        loading="lazy"
      />

      <!-- Hover Quick overlay with Expand Icon -->
      <div 
        class="absolute inset-0 bg-dark-950/45 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20 cursor-pointer"
        @click="$emit('view', image)"
      >
        <div class="p-3.5 rounded-full bg-brand-600/90 text-white shadow-lg shadow-brand-600/40 transform scale-75 group-hover:scale-100 transition-all duration-300 hover:bg-brand-500">
          <Maximize2 class="w-5 h-5" />
        </div>
      </div>

      <!-- License Badge Overlay -->
      <div class="absolute top-3 right-3 z-20">
        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-dark-950/80 backdrop-blur-md text-[10px] font-bold text-slate-300 uppercase tracking-wider border border-slate-800/80">
          <Copyright class="w-3 h-3 text-brand-400" />
          {{ image.license }}
        </span>
      </div>
    </div>

    <!-- Content Details -->
    <div class="flex flex-col flex-grow p-5">
      <!-- Title -->
      <h3 class="text-base font-semibold text-slate-100 group-hover:text-brand-300 transition-colors duration-300 mb-3 line-clamp-1" :title="image.title">
        {{ image.title || 'Sans titre' }}
      </h3>

      <!-- Author -->
      <div class="flex items-center gap-2 text-slate-400 text-xs mb-5">
        <User class="w-3.5 h-3.5 text-slate-500 shrink-0" />
        <span class="truncate" :title="image.author">
          {{ image.author }}
        </span>
      </div>

      <!-- Action Button -->
      <button
        @click="$emit('view', image)"
        class="mt-auto w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-dark-900/60 hover:bg-brand-600/20 text-slate-300 hover:text-white border border-slate-800 hover:border-brand-500/30 font-medium text-xs tracking-wide transition-all duration-300 active:scale-98"
      >
        <span>Voir en grand</span>
        <ArrowUpRight class="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { 
  User, 
  Copyright, 
  Maximize2, 
  ArrowUpRight,
  Image as ImageIcon 
} from '@lucide/vue'

defineProps({
  image: {
    type: Object,
    required: true
  }
})

defineEmits(['view'])

const imageLoading = ref(true)

function onImageLoaded() {
  imageLoading.value = false
}
</script>
