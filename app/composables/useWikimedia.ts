import { ref } from 'vue'

export interface WikimediaImage {
  id: string
  title: string
  rawTitle: string
  url: string
  thumbnailUrl: string
  descriptionUrl: string
  author: string
  license: string
  licenseUrl: string
  dateTime: string
  description: string
}

export interface Category {
  label: string
  value: string
  icon?: string
}

export const categories: Category[] = [
  { label: 'Paysages', value: 'Category:Landscapes' },
  { label: 'Forêts', value: 'Category:Forests' },
  { label: 'Montagnes', value: 'Category:Mountains' },
  { label: 'Plages', value: 'Category:Beaches' },
  { label: 'Espace', value: 'Category:Space' },
  { label: 'Architecture', value: 'Category:Architecture' }
]

// Helper to strip HTML tags (useful for author fields and descriptions containing links)
function stripHtml(html: string): string {
  if (!html) return ''
  // Basic regex to strip HTML tags
  let cleaned = html.replace(/<[^>]*>/g, '')
  // Decode common HTML entities
  cleaned = cleaned
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
  return cleaned.trim()
}

// Helper to clean File titles
function cleanTitle(title: string): string {
  if (!title) return ''
  // Remove "File:" or "Fichier:" prefix
  let cleaned = title.replace(/^(File|Fichier):/i, '')
  // Remove common image extensions
  cleaned = cleaned.replace(/\.(jpg|jpeg|png|gif|svg|webp|tiff|bmp)$/i, '')
  // Replace underscores with spaces
  cleaned = cleaned.replace(/_/g, ' ')
  return cleaned.trim()
}

export function useWikimedia() {
  const images = ref<WikimediaImage[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const activeCategory = ref<Category>(categories[0])

  // Dedicated function to build the API URL
  function buildWikimediaUrl(categoryValue: string, limit: number = 24, width: number = 800): string {
    const baseUrl = 'https://commons.wikimedia.org/w/api.php'
    const params = new URLSearchParams({
      action: 'query',
      generator: 'categorymembers',
      gcmtitle: categoryValue,
      gcmtype: 'file',
      gcmlimit: limit.toString(),
      prop: 'imageinfo',
      iiprop: 'url|extmetadata',
      iiurlwidth: width.toString(),
      format: 'json',
      origin: '*'
    })
    return `${baseUrl}?${params.toString()}`
  }

  // Fetch images for a given category
  async function fetchCategoryImages(category: Category) {
    activeCategory.value = category
    loading.value = true
    error.value = null
    images.value = []

    try {
      const url = buildWikimediaUrl(category.value)
      const response = await fetch(url)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      if (!data.query || !data.query.pages) {
        // Some categories might return empty or invalid formats
        images.value = []
        return
      }

      const pages = data.query.pages
      const formattedImages: WikimediaImage[] = []

      for (const key in pages) {
        const page = pages[key]
        if (page.imageinfo && page.imageinfo.length > 0) {
          const info = page.imageinfo[0]
          const metadata = info.extmetadata || {}

          // Get clean metadata values
          const rawAuthor = metadata.Artist?.value || 'Auteur inconnu'
          const author = stripHtml(rawAuthor)
          
          const license = metadata.LicenseShortName?.value || 'Licence non précisée'
          const licenseUrl = metadata.LicenseUrl?.value || ''
          const dateTime = metadata.DateTimeOriginal?.value || metadata.DateTime?.value || 'Date inconnue'
          
          const rawDesc = metadata.ImageDescription?.value || ''
          const description = stripHtml(rawDesc)

          formattedImages.push({
            id: page.pageid.toString(),
            title: cleanTitle(page.title),
            rawTitle: page.title,
            url: info.url,
            thumbnailUrl: info.thumburl || info.url, // Fallback to full URL if thumburl doesn't exist
            descriptionUrl: info.descriptionurl || '',
            author,
            license,
            licenseUrl,
            dateTime: stripHtml(dateTime),
            description
          })
        }
      }

      // Sort or filter if needed, then set images
      images.value = formattedImages
    } catch (err: any) {
      console.error('Error fetching from Wikimedia Commons:', err)
      error.value = 'Impossible de charger les images.'
    } finally {
      loading.value = false
    }
  }

  return {
    images,
    loading,
    error,
    activeCategory,
    categories,
    fetchCategoryImages
  }
}
