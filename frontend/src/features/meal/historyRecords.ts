import type { MealRecord, Restaurant } from './mealStore'
import type { RestaurantHistoryItem } from './useRestaurantHistory'

export type HistoryCard = { key: string; name: string; distance?: string; mapUrl?: string }

function fromServer(record: RestaurantHistoryItem): Omit<HistoryCard, 'key'> {
  const meters = record.distanceMeters
  const distance = typeof meters === 'number' && Number.isFinite(meters) && meters >= 0
    ? record.distanceType === 'WALKING' && typeof record.walkingMinutes === 'number'
      ? `도보 ${record.walkingMinutes}분 · ${meters}m` : `직선거리 ${meters}m`
    : undefined
  return {
    name: record.name, distance,
    mapUrl: `https://map.naver.com/p/search/${encodeURIComponent(`${record.name} ${record.address ?? ''}`.trim())}`,
  }
}

// Preserve each meal session, including repeat visits, while avoiding server/cache duplicates.
export function historyCards(local: MealRecord[], remote: RestaurantHistoryItem[], catalog: Restaurant[]): HistoryCard[] {
  const cachedServerIds = new Set(local.filter(item => item.mode === 'restaurant').map(item => item.id))
  const cards = local.map(record => {
    const key = `meal:${record.sessionId}:${record.id}`
    if (record.mode === 'delivery') return { key, name: record.menu }
    const server = remote.find(item => record.id === `restaurant-${item.id}`)
    if (server) return { key, ...fromServer(server) }
    const restaurant = record.restaurantDetails ?? catalog.find(item => item.id === record.restaurantId && item.name === record.restaurant)
    return { key, name: record.restaurant, distance: restaurant?.distance, mapUrl: restaurant?.mapUrl
      ?? `https://map.naver.com/p/search/${encodeURIComponent(record.restaurant)}` }
  })
  return [...cards, ...remote.filter(record => !cachedServerIds.has(`restaurant-${record.id}`))
    .map(record => ({ key: `server:${record.id}`, ...fromServer(record) }))]
}
