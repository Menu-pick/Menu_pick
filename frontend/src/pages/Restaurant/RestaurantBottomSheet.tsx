import BottomSheet, { type BottomSheetProps } from '../../features/meal/MealBottomSheet'
import { MealButton, Notice, useMealRoom } from '../../features/meal/MealUI'
import { confirmApiMeal } from '../../features/meal/mealApi'
import { useMealApiAction } from '../../features/meal/useMealApiAction'
import { restaurantRecommendations, useMealStore, useRoomMeal } from '../../features/meal/mealStore'
import { useNavigate, useSearchParams } from 'react-router'
import { useEffect } from 'react'

type RestaurantBottomSheetProps = Omit<BottomSheetProps, 'title'> & { menuName?: string }
const longPreviewNames = ['미분당 강남역점', '포포쌀국수 강남역 사거리 직영점', '사이공포 정통 베트남 쌀국수와 수제 월남쌈 전문점 강남본점']

// Figma: 09
export default function RestaurantBottomSheet({ menuName = '쌀국수', ...props }: RestaurantBottomSheetProps) {
  const roomId = useMealRoom()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const room = useRoomMeal(roomId)
  const { run, pending, message } = useMealApiAction()
  const { restaurantId } = room
  const catalog = useMealStore(state => state.restaurantCatalog)
  const { items: restaurants, preview } = restaurantRecommendations(room, catalog)
  const displayRestaurants = roomId === 'demo' && !room.remote && params.get('names') === 'long'
    ? restaurants.map((restaurant, index) => ({ ...restaurant, name: longPreviewNames[index % longPreviewNames.length] }))
    : restaurants
  const selected = restaurants.find(item => item.id === restaurantId)
  const firstRestaurantId = restaurants[0]?.id
  const select = useMealStore(state => state.selectRestaurant)
  const complete = useMealStore(state => state.complete)
  useEffect(() => {
    if (!selected && firstRestaurantId && !room.completedRecordId) select(roomId, firstRestaurantId)
  }, [selected, firstRestaurantId, room.completedRecordId, roomId, select])
  return <BottomSheet {...props} showHandle dismissOnBackdrop className="meal-sheet restaurant-sheet" title="주변 식당">
    <p className="sheet-subtitle">{preview ? '주변 식당 예시 · 가까운 순' : `${menuName} 기준 · 가까운 순`}</p>
    <div className="restaurant-list" role="radiogroup" aria-label="추천 식당">
      {displayRestaurants.map(restaurant => <div className="meal-card restaurant-card" key={restaurant.id}>
        <span className="restaurant-monogram">{restaurant.monogram}</span>
        <div className="restaurant-info">
          <div className="restaurant-heading"><h3>{restaurant.name}</h3><a className="map-link" href={restaurant.mapUrl} target="_blank" rel="noreferrer" aria-label={`${restaurant.name} 네이버 지도에서 찾기`}>N 길찾기 ↗</a></div>
          <p>{restaurant.distance}</p>
        </div>
        <button type="button" className="restaurant-radio" role="radio" aria-checked={restaurantId === restaurant.id} aria-label={`${restaurant.name} 선택`}
          onClick={() => select(roomId, restaurant.id)}>{restaurantId === restaurant.id ? '✓' : ''}</button>
      </div>)}
    </div>
    <MealButton disabled={!selected || pending} onClick={() => {
      if (room.remote) {
        void run(async () => {
          const record = await confirmApiMeal(roomId, false)
          props.onClose()
          navigate(`/room/${roomId}/complete?record=${record.id}`)
        })
        return
      }
      const record = complete(roomId, 'restaurant')
      props.onClose()
      navigate(`/room/${roomId}/complete${record ? `?record=${record.id}` : ''}`)
    }}>이 식당으로 확정하기</MealButton>
    <Notice>{message}</Notice>
  </BottomSheet>
}
