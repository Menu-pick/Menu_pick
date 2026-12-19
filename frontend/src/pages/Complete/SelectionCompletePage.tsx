import { useNavigate, useSearchParams } from 'react-router'
import { Divider, MealButton, MealScreen, useMealRoom } from '../../features/meal/MealUI'
import { assets } from '../../features/meal/assets'
import { useMealStore, useRoomMeal } from '../../features/meal/mealStore'

import ResultShareDialog from '../../features/meal/ResultShareDialog'
import { readSharedMeal } from '../../features/meal/resultShare'
import { previewMenus } from '../../features/meal/previewMenus'

// Figma: 10, 11
export default function SelectionCompletePage({ publicShare = false }: { publicShare?: boolean }) {
  const roomId = useMealRoom()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const room = useRoomMeal(roomId)
  const records = useMealStore(state => state.records)
  const recordId = params.get('record') ?? room.completedRecordId
  const record = recordId ? records.find(item => item.roomId === roomId && item.id === recordId) : records.findLast(item => item.roomId === roomId && (!room.remote || item.sessionId === room.sessionId))
  const menuCatalog = useMealStore(state => state.menuCatalog)
  // The current confirmed session is authoritative. Older records keep their own image.
  const currentConfirmation = room.status === 'CONFIRMED' && (!record || record.sessionId === room.sessionId)
    && (!params.has('record') || Boolean(record)) ? room.confirmedMenu : undefined
  const candidates = room.remote ? room.candidates : [...room.candidates, ...menuCatalog, ...previewMenus]
  const recordedMenu = record ? candidates.find(item => item.id === record.menuId && item.name === record.menu)
    ?? candidates.find(item => item.name === record.menu) : undefined
  const selectedMeal = currentConfirmation
    ? { name: currentConfirmation.name, image: currentConfirmation.image }
    : record && (record.menuImage || recordedMenu?.image)
      ? { name: record.menu, image: record.menuImage ?? recordedMenu!.image } : undefined
  const meal = publicShare ? readSharedMeal(params.toString()) : selectedMeal
  const showShare = publicShare || params.get('share') === 'open'
  const changeShare = (open: boolean) => {
    if (publicShare) { navigate('/home'); return }
    const next = new URLSearchParams(params)
    if (open) next.set('share', 'open')
    else next.delete('share')
    navigate({ pathname: `/room/${roomId}/complete`, search: next.toString() }, { replace: !open })
  }
  return <MealScreen className="complete-page" background={assets.complete.img10}>
    <div className="meal-card complete-card"><img className="complete-illustration" src={assets.complete.imgChatGptImage20269210806541} alt="활짝 웃는 밥그릇" />
      <h1>선택 완료</h1><Divider /><p>오늘의 한끼가 정해졌어요.</p>
    </div>
    <div className="complete-actions"><MealButton disabled={!meal} onClick={() => changeShare(true)}>결과 공유하기</MealButton>
      <MealButton secondary onClick={() => navigate(publicShare ? '/home' : `/room/${roomId}`)}>방으로 돌아가기</MealButton></div>
    {showShare && <ResultShareDialog meal={meal} onClose={() => changeShare(false)} />}
  </MealScreen>
}
