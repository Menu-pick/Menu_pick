import Button from '../../components/common/Button'
import type { HistoryCard } from './historyRecords'

export default function HistoryRecordCard({ record, selected, onSelect }: { record: HistoryCard; selected: boolean; onSelect: () => void }) {
  return <article className="meal-card restaurant-card history-record">
    <span className="restaurant-monogram" aria-hidden="true">{Array.from(record.name.trim())[0]}</span>
    <div className="restaurant-info">
      <div className="restaurant-heading"><h3>{record.name}</h3>{record.mapUrl && <a className="map-link" href={record.mapUrl} target="_blank" rel="noreferrer" aria-label={`${record.name} 네이버 지도에서 찾기`}>N 길찾기 ↗</a>}</div>
      {record.distance && <p>{record.distance}</p>}
    </div>
    <Button className="restaurant-radio" role="radio" aria-checked={selected} aria-label={`${record.name} 기록 선택`} onClick={onSelect}>{selected ? '✓' : ''}</Button>
  </article>
}
