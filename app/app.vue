<template>
  <div class="min-h-screen flex flex-col bg-dark-950 text-slate-100 font-sans selection:bg-brand-500 selection:text-white">
    <!-- Header -->
    <AppHeader />

    <!-- Categories Selector -->
    <CategorySelector 
      :categories="categories"
      :active-category="activeCategory"
      @select="onCategorySelect"
    />

    <!-- Main Content Area -->
    <main class="flex-grow container mx-auto px-4 py-8 md:py-12 max-w-7xl">
      <!-- Search & Stats Panel -->
      <div class="mb-8 md:mb-10 flex flex-col sm:flex-row gap-4 items-center justify-between animate-fade-in">
        <!-- Search bar -->
        <div class="relative w-full sm:max-w-md">
          <span class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
            <Search class="w-4 h-4" />
          </span>
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Rechercher par titre ou auteur..." 
            class="w-full pl-11 pr-10 py-3 rounded-2xl bg-dark-900/50 border border-slate-800 focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/30 text-slate-200 placeholder-slate-500 outline-none text-sm transition-all duration-300"
          />
          <button 
            v-if="searchQuery"
            @click="searchQuery = ''"
            class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-white transition-colors"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Info / Stats -->
        <div class="text-xs text-slate-500 font-medium shrink-0 bg-dark-900/30 px-4 py-2 rounded-xl border border-slate-900">
          <span class="text-slate-300 font-semibold">{{ filteredImages.length }}</span> images sur <span class="text-slate-300 font-semibold">{{ images.length }}</span> dans <span class="text-brand-400 font-semibold">{{ activeCategory.label }}</span>
        </div>
      </div>

      <!-- Loading skeleton grid -->
      <div 
        v-if="loading"
        class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
      >
        <div 
          v-for="i in 8" 
          :key="i"
          class="flex flex-col rounded-2xl overflow-hidden bg-dark-900/40 border border-slate-800/50"
        >
          <div class="w-full aspect-[4/3] shimmer-bg"></div>
          <div class="p-5 space-y-3">
            <div class="h-4 bg-slate-800 rounded-md w-3/4 shimmer-bg"></div>
            <div class="h-3 bg-slate-800 rounded-md w-1/2 shimmer-bg"></div>
            <div class="h-9 bg-slate-800 rounded-xl w-full mt-4 shimmer-bg"></div>
          </div>
        </div>
      </div>

      <!-- Error State -->
      <div 
        v-else-if="error"
        class="max-w-md mx-auto my-12 p-8 rounded-2xl bg-red-500/5 border border-red-500/20 text-center animate-fade-in"
      >
        <AlertTriangle class="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 class="text-lg font-bold text-white mb-2">Erreur de chargement</h3>
        <p class="text-sm text-slate-400 mb-6">{{ error }}</p>
        <button
          @click="fetchCategoryImages(activeCategory)"
          class="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs tracking-wider uppercase transition-colors"
        >
          Réessayer
        </button>
      </div>

      <!-- Empty State -->
      <div 
        v-else-if="filteredImages.length === 0"
        class="max-w-md mx-auto my-12 p-8 rounded-2xl bg-dark-900/30 border border-slate-900/80 text-center animate-fade-in"
      >
        <FolderOpen class="w-12 h-12 text-slate-600 mx-auto mb-4" />
        <h3 class="text-lg font-bold text-white mb-2">Aucun résultat</h3>
        <p class="text-sm text-slate-400">
          Nous n'avons trouvé aucun fond d'écran correspondant à votre recherche "{{ searchQuery }}".
        </p>
      </div>

      <!-- Image Grid -->
      <div 
        v-else
        class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-fade-in"
      >
        <ImageCard 
          v-for="img in filteredImages"
          :key="img.id"
          :image="img"
          @view="openModal"
        />
      </div>
    </main>

    <!-- Footer -->
    <footer class="mt-auto py-8 border-t border-slate-900 bg-dark-950/60 text-center text-xs text-slate-500">
      <div class="container mx-auto px-4 space-y-2">
        <p>© 2026 Horizon Commons. Réalisé avec Nuxt 3 & Tailwind CSS.</p>
        <p>
          Toutes les images proviennent de 
          <a href="https://commons.wikimedia.org" target="_blank" rel="noopener noreferrer" class="hover:text-brand-400 underline transition-colors">
            Wikimedia Commons
          </a> 
          et appartiennent à leurs créateurs respectifs.
        </p>
      </div>
    </footer>

    <!-- Viewer Modal -->
    <ImageModal
      v-if="selectedImage"
      :image="selectedImage"
      :current-index="selectedImageIndex"
      :total-count="filteredImages.length"
      @close="closeModal"
      @next="nextImage"
      @prev="prevImage"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  Search, 
  X, 
  AlertTriangle, 
  FolderOpen 
} from '@lucide/vue'
import { useWikimedia } from '~/composables/useWikimedia'

// Fetch and state from our composable
const {
  images,
  loading,
  error,
  activeCategory,
  categories,
  fetchCategoryImages
} = useWikimedia()

// Search state
const searchQuery = ref('')
const selectedImage = ref(null)

// Compute filtered images list based on search bar
const filteredImages = computed(() => {
  const query = searchQuery.value.toLowerCase().trim()
  if (!query) return images.value
  
  return images.value.filter(img => 
    img.title.toLowerCase().includes(query) || 
    img.author.toLowerCase().includes(query)
  )
})

// Index calculations for navigation in modal
const selectedImageIndex = computed(() => {
  if (!selectedImage.value) return -1
  return filteredImages.value.findIndex(img => img.id === selectedImage.value.id)
})

function onCategorySelect(category) {
  // Clear search on category change
  searchQuery.value = ''
  fetchCategoryImages(category)
}

// Modal actions
function openModal(image) {
  selectedImage.value = image
}

function closeModal() {
  selectedImage.value = null
}

function nextImage() {
  if (filteredImages.value.length <= 1) return
  const nextIdx = (selectedImageIndex.value + 1) % filteredImages.value.length
  selectedImage.value = filteredImages.value[nextIdx]
}

function prevImage() {
  if (filteredImages.value.length <= 1) return
  const prevIdx = (selectedImageIndex.value - 1 + filteredImages.value.length) % filteredImages.value.length
  selectedImage.value = filteredImages.value[prevIdx]
}

// Initial fetch on mount
onMounted(() => {
  fetchCategoryImages(activeCategory.value)
})
</script>
