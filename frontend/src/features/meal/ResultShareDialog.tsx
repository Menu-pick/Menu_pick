import { useEffect, useRef, useState } from 'react'
import Button from '../../components/common/Button'
import { saveMealImage, sharedMealUrl, type SharedMeal } from './resultShare'

export default function ResultShareDialog({ meal, onClose }: { meal?: SharedMeal; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3000)
    return () => window.clearTimeout(timer)
  }, [notice])
  const copy = async () => {
    if (!meal) return
    try {
      await navigator.clipboard.writeText(sharedMealUrl(meal))
      setNotice('링크를 복사했어요.')
    } catch { setNotice('링크를 복사하지 못했어요. 다시 시도해주세요.') }
  }
  const save = async () => {
    if (!meal || saving) return
    setSaving(true)
    try { await saveMealImage(meal); setNotice('공유 이미지를 저장했어요.') }
    catch { setNotice('이미지를 저장하지 못했어요. 다시 시도해주세요.') }
    finally { setSaving(false) }
  }
  return <dialog ref={ref} className="result-share-dialog" aria-labelledby="result-share-title" onCancel={event => { event.preventDefault(); onClose() }}>
    <h2 id="result-share-title">결과 공유하기</h2>
    <Button className="result-share-close" aria-label="공유 팝업 닫기" onClick={onClose}><img src="/figma/share/close.svg" alt="" /></Button>
    <div className="result-share-preview">
      {meal ? <><img className="result-share-photo" src={meal.image} alt={meal.name} /><h3>{meal.name}</h3>
        <div className="result-share-divider" aria-hidden="true"><span /><img src="/figma/share/cutlery.svg" alt="" /><span /></div>
        <p>오늘의 한끼가 정해졌어요.</p></> : <p className="result-share-empty">공유할 확정 메뉴가 없어요.</p>}
    </div>
    <div className="result-share-options">
      <Button disabled={!meal} onClick={copy}><span className="result-share-link-icon"><img src="/figma/share/link.svg" alt="" /></span><span>링크 복사</span></Button>
      <Button disabled={!meal || saving} onClick={save}><img src="/figma/share/download.svg" alt="" /><span>이미지 저장</span></Button>
    </div>
    <p className="result-share-caption" role="status">{notice || '친구들에게 오늘의 밥픽을 공유해보세요.'}</p>
  </dialog>
}
