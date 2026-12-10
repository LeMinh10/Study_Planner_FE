import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { Howl } from 'howler'
import { notificationHref } from '../api/notifications'
import type { NotificationItem } from '../api/notifications'
import bellUrl from '../assets/task-reminder-bell.mp3'
import { FocusDialog } from '../focus/FocusDialog'
import { Icon } from './Icon'

const storageKey = 'studyplanner:dismissed-reminders'
const playedStorageKey = 'studyplanner:played-reminders'

function readReminderKeys(storageKey: string): string[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(saved) ? saved.filter(key => typeof key === 'string').slice(-60) : []
  } catch { return [] }
}

function reminderKey(item: NotificationItem) {
  return item.ma + ':' + item.ngayPhat
}

export function TaskReminderPopup({ items, saving, mark, formatDate }: {
  items: NotificationItem[]
  saving: boolean
  mark: (item: NotificationItem) => Promise<boolean>
  formatDate: (value: string) => string
}) {
  const navigate = useNavigate()
  const [dismissed, setDismissed] = useState(() => readReminderKeys(storageKey))
  const [focusKey, setFocusKey] = useState('')
  const [failedKey, setFailedKey] = useState('')
  const bell = useRef<Howl | null>(null)
  const [played] = useState(() => new Set(readReminderKeys(playedStorageKey)))
  const item = items.find(row => !dismissed.includes(reminderKey(row)))
  const key = item ? reminderKey(item) : ''

  useEffect(() => {
    const sound = new Howl({ src: [bellUrl], format: ['mp3'], volume: 0.25 })
    bell.current = sound
    return () => { sound.unload(); bell.current = null }
  }, [])

  useEffect(() => {
    if (!key) return
    let active = true
    queueMicrotask(() => {
      if (!active || played.has(key) || !bell.current) return
      played.add(key)
      try { sessionStorage.setItem(playedStorageKey, JSON.stringify([...played].slice(-60))) } catch { /* Bộ nhớ của tab vẫn giữ trạng thái. */ }
      bell.current.play()
    })
    return () => { active = false }
  }, [key, played])

  if (!item) return null

  function dismiss() {
    const updated = [...dismissed, key].slice(-60)
    setDismissed(updated)
    setFocusKey('')
    try { sessionStorage.setItem(storageKey, JSON.stringify(updated)) } catch { /* Bộ nhớ của tab vẫn giữ trạng thái. */ }
  }

  async function openTask(item: NotificationItem) {
    if (await mark(item)) {
      dismiss()
      navigate(notificationHref(item))
    } else setFailedKey(key)
  }

  function focus(mode: 'Pomodoro' | 'Stopwatch', item: NotificationItem) {
    dismiss()
    navigate('/focus?' + new URLSearchParams({ task: String(item.maNhiemVu), mode }))
  }

  return createPortal(<aside className="task-reminder-popup" aria-label="Nhắc hạn nhiệm vụ">
    <div className="task-reminder-header">
      <span className="task-reminder-icon"><Icon name="bell" size={20} /></span>
      <div className="task-reminder-content" role="status">
        <p className="task-reminder-title">Nhắc hạn nhiệm vụ</p>
        <strong>{item.tenNhiemVu}</strong>
        {item.hanHieuLuc && <p className="task-reminder-due"><Icon name="clock" size={15} />
          <span>Hạn <time dateTime={item.hanHieuLuc}>{formatDate(item.hanHieuLuc)}</time></span>
        </p>}
      </div>
      <button className="task-reminder-close" type="button" aria-label="Đóng nhắc hạn" title="Đóng nhắc hạn" disabled={saving} onClick={dismiss}><Icon name="close" size={18} /></button>
    </div>
    {failedKey === key && <p className="task-reminder-error" role="alert">Chưa mở được nhiệm vụ. Vui lòng thử lại.</p>}
    <div className="task-reminder-actions">
      <button type="button" className="task-reminder-view" disabled={saving} onClick={() => void openTask(item)}>Xem nhiệm vụ<Icon name="arrow-right" size={16} /></button>
      <button type="button" onClick={() => setFocusKey(key)}><Icon name="play" size={16} />Tập trung ngay</button>
    </div>
    {focusKey === key && <FocusDialog title="Tập trung ngay" close={() => setFocusKey('')}>
      <p>{item.tenNhiemVu}</p>
      <footer>
        <button type="button" onClick={() => focus('Stopwatch', item)}>Đếm lên</button>
        <button type="button" className="focus-primary" onClick={() => focus('Pomodoro', item)}>Pomodoro</button>
      </footer>
    </FocusDialog>}
  </aside>, document.body)
}
