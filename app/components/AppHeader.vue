<template>
  <header class="relative w-full overflow-hidden border-b border-slate-800/60 bg-dark-950/70 py-10 md:py-14">
    <!-- Background glow/effects -->
    <div class="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-brand-500/10 blur-[100px] pointer-events-none"></div>
    <div class="absolute top-10 right-10 h-72 w-72 rounded-full bg-blue-500/5 blur-[120px] pointer-events-none"></div>

    <div class="container mx-auto px-4 text-center relative z-10">
      <!-- Icon/Badge -->
      <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold uppercase tracking-wider mb-4 animate-fade-in">
        <Image class="w-3.5 h-3.5" />
        Bibliothèque Publique
      </div>

      <!-- Main Title -->
      <h1 class="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 text-glow bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
        Horizon <span class="bg-gradient-to-r from-brand-400 to-violet-600 bg-clip-text text-transparent">Commons</span>
      </h1>

      <!-- Subtitle -->
      <p class="max-w-xl mx-auto text-slate-400 text-base md:text-lg font-light leading-relaxed">
        Découvrez et téléchargez des fonds d’écran exceptionnels capturés par des photographes du monde entier, issus des archives de <span class="text-slate-200 font-medium border-b border-brand-500/30">Wikimedia Commons</span>.
      </p>

      <!-- Decorative line -->
      <div class="w-24 h-1 bg-gradient-to-r from-brand-500 to-violet-600 mx-auto mt-8 rounded-full shadow-lg shadow-brand-500/20"></div>
    </div>
  </header>
</template>

<script setup>
import { Image } from '@lucide/vue'
</script>
