<template>
  <Teleport to="body">
    <!-- Main Modal Overlay -->
    <div 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 lg:p-10 bg-dark-950/90 backdrop-blur-md transition-all duration-300 animate-fade-in"
      role="dialog"
      aria-modal="true"
      @click.self="close"
    >
      <!-- Close Button Top Right -->
      <button 
        @click="close"
        class="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-dark-900/60 hover:bg-brand-600 text-slate-300 hover:text-white transition-all duration-300 border border-slate-800 hover:border-brand-500/50"
        aria-label="Fermer la visionneuse"
      >
        <X class="w-5 h-5" />
      </button>

      <!-- Prev Button (Desktop) -->
      <button
        v-if="hasMultiple"
        @click="prev"
        class="absolute left-4 z-40 p-3 rounded-full bg-dark-900/60 hover:bg-brand-600 text-slate-300 hover:text-white transition-all duration-300 border border-slate-800 hover:border-brand-500/50 hidden md:block active:scale-95"
        aria-label="Image précédente"
      >
        <ChevronLeft class="w-6 h-6" />
      </button>

      <!-- Next Button (Desktop) -->
      <button
        v-if="hasMultiple"
        @click="next"
        class="absolute right-4 z-40 p-3 rounded-full bg-dark-900/60 hover:bg-brand-600 text-slate-300 hover:text-white transition-all duration-300 border border-slate-800 hover:border-brand-500/50 hidden md:block active:scale-95"
        aria-label="Image suivante"
      >
        <ChevronRight class="w-6 h-6" />
      </button>

      <!-- Modal Content Card -->
      <div 
        class="relative w-full max-w-6xl max-h-[90vh] bg-dark-900/90 rounded-2xl border border-slate-800/80 overflow-hidden flex flex-col md:flex-row shadow-2xl animate-scale-up z-30"
      >
        <!-- Left Side: Image display -->
        <div class="relative flex-grow bg-black flex items-center justify-center p-2 min-h-[40vh] md:min-h-0 md:w-3/5">
          <!-- Image skeleton/loader -->
          <div v-if="loadingImage" class="absolute inset-0 flex items-center justify-center bg-dark-905">
            <Loader2 class="w-8 h-8 text-brand-500 animate-spin" />
          </div>

          <img 
            :src="image.url" 
            :alt="image.title"
            @load="loadingImage = false"
            class="max-w-full max-h-[40vh] md:max-h-[80vh] object-contain transition-opacity duration-300"
            :class="loadingImage ? 'opacity-0' : 'opacity-100'"
          />

          <!-- Mobile navigation indicators on top of image -->
          <div class="absolute bottom-4 left-0 right-0 flex justify-center gap-6 md:hidden">
            <button 
              @click="prev" 
              class="p-2 rounded-full bg-dark-900/80 text-white border border-slate-800"
              aria-label="Image précédente"
            >
              <ChevronLeft class="w-5 h-5" />
            </button>
            <span class="px-3 py-1.5 rounded-full bg-dark-900/80 text-xs text-slate-300 font-semibold border border-slate-800">
              {{ currentIndex + 1 }} / {{ totalCount }}
            </span>
            <button 
              @click="next" 
              class="p-2 rounded-full bg-dark-900/80 text-white border border-slate-800"
              aria-label="Image suivante"
            >
              <ChevronRight class="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Right Side: Metadata Panel -->
        <div class="w-full md:w-2/5 p-6 md:p-8 flex flex-col border-t md:border-t-0 md:border-l border-slate-800/80 bg-dark-900/40 overflow-y-auto">
          <!-- Title -->
          <h2 class="text-xl md:text-2xl font-bold text-white mb-4 leading-tight">
            {{ image.title || 'Sans titre' }}
          </h2>

          <!-- Metadata List -->
          <div class="space-y-4 flex-grow">
            <!-- Author -->
            <div class="flex flex-col gap-1">
              <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Auteur</span>
              <div class="flex items-center gap-2 text-slate-200">
                <User class="w-4 h-4 text-brand-400 shrink-0" />
                <span class="text-sm font-medium">{{ image.author }}</span>
              </div>
            </div>

            <!-- Date -->
            <div class="flex flex-col gap-1">
              <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Date de publication</span>
              <div class="flex items-center gap-2 text-slate-300">
                <Calendar class="w-4 h-4 text-brand-400 shrink-0" />
                <span class="text-sm">{{ image.dateTime }}</span>
              </div>
            </div>

            <!-- License -->
            <div class="flex flex-col gap-1">
              <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Licence d'utilisation</span>
              <div class="flex items-center gap-2">
                <a 
                  v-if="image.licenseUrl"
                  :href="image.licenseUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-500/10 hover:bg-brand-500/20 text-brand-300 hover:text-brand-200 text-xs font-semibold border border-brand-500/20 transition-all duration-300"
                >
                  <Copyright class="w-3.5 h-3.5" />
                  <span>{{ image.license }}</span>
                  <ExternalLink class="w-3 h-3 ml-0.5" />
                </a>
                <span 
                  v-else 
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  <Copyright class="w-3.5 h-3.5" />
                  <span>{{ image.license }}</span>
                </span>
              </div>
            </div>

            <!-- Description -->
            <div class="flex flex-col gap-1" v-if="image.description">
              <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Description</span>
              <div class="max-h-36 overflow-y-auto pr-2 text-xs text-slate-400 leading-relaxed border-l-2 border-slate-800 pl-3">
                {{ image.description }}
              </div>
            </div>
          </div>

          <!-- Bottom Actions -->
          <div class="mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row gap-3">
            <a 
              :href="image.url" 
              target="_blank" 
              download
              class="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-violet-600 hover:from-brand-500 hover:to-violet-500 text-white font-semibold text-sm shadow-lg shadow-brand-600/20 transition-all duration-300 active:scale-98"
            >
              <Download class="w-4 h-4" />
              <span>Ouvrir HD / Télécharger</span>
            </a>
            
            <a 
              v-if="image.descriptionUrl"
              :href="image.descriptionUrl" 
              target="_blank" 
              rel="noopener noreferrer"
              class="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-dark-900/60 hover:bg-dark-800/80 text-slate-300 hover:text-white border border-slate-800 font-medium text-xs transition-all duration-300"
            >
              <span>Source Commons</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  User, 
  Calendar, 
  Copyright, 
  ExternalLink, 
  Download,
  Loader2
} from '@lucide/vue'

const props = defineProps({
  image: {
    type: Object,
    required: true
  },
  currentIndex: {
    type: Number,
    required: true
  },
  totalCount: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['close', 'next', 'prev'])

const loadingImage = ref(true)
const hasMultiple = ref(props.totalCount > 1)

// Reset image loader status when the image source changes
watch(() => props.image, () => {
  loadingImage.value = true
})

function close() {
  emit('close')
}

function next() {
  emit('next')
}

function prev() {
  emit('prev')
}

// Handle keyboard events (Escape, Left, Right arrows)
function handleKeydown(e) {
  if (e.key === 'Escape') {
    close()
  } else if (e.key === 'ArrowRight') {
    next()
  } else if (e.key === 'ArrowLeft') {
    prev()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  // Prevent scrolling on the main page while modal is active
  document.body.style.overflow = 'hidden'
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  // Restore scrollability
  document.body.style.overflow = ''
})
</script>
