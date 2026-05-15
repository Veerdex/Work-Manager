import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiGet } from '../api'

export default function Schedule() {
  const { token } = useAuth()
  const [meetings, setMeetings] = useState([])
  const [weekOffset, setWeekOffset] = useState(0)

  useEffect(() => { apiGet('/meetings', token).then(setMeetings) }, [token])

  const getWeekDays = (offset) => {
    const today = new Date()
    const start = new Date(today)
    start.setDate(today.getDate() - today.getDay() + offset * 7)
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      return d
    })
  }

  const days = getWeekDays(weekOffset)
  const today = new Date().toISOString().split('T')[0]

  const meetingsOnDay = (date) => {
    const dateStr = date.toISOString().split('T')[0]
    return meetings.filter(m => m.date === dateStr).sort((a, b) => a.time.localeCompare(b.time))
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Schedule</h1>
        <div className="week-nav">
          <button onClick={() => setWeekOffset(w => w - 1)}>← Prev</button>
          <button onClick={() => setWeekOffset(0)}>Today</button>
          <button onClick={() => setWeekOffset(w => w + 1)}>Next →</button>
        </div>
      </div>

      <div className="calendar-week">
        {days.map(day => {
          const dateStr = day.toISOString().split('T')[0]
          const dayMeetings = meetingsOnDay(day)
          return (
            <div key={dateStr} className={`calendar-day ${dateStr === today ? 'today' : ''}`}>
              <div className="day-header">
                <span className="day-name">{day.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                <span className="day-num">{day.getDate()}</span>
              </div>
              <div className="day-events">
                {dayMeetings.length === 0
                  ? <p className="no-events">—</p>
                  : dayMeetings.map(m => (
                    <div key={m.id} className="event">
                      <strong>{m.time}</strong> {m.title}
                    </div>
                  ))
                }
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}