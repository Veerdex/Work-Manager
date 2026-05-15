import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiGet } from '../api'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}

export default function Dashboard() {
  const { token, user } = useAuth()
  const [meetings, setMeetings] = useState([])
  const [tasks, setTasks] = useState([])
  const [reminders, setReminders] = useState([])

  useEffect(() => {
    apiGet('/meetings', token).then(setMeetings)
    apiGet('/tasks', token).then(setTasks)
    apiGet('/reminders', token).then(setReminders)
  }, [token])

  const today = new Date().toISOString().split('T')[0]
  const todayMeetings = meetings.filter(m => m.date === today)
  const pendingTasks = tasks.filter(t => !t.completed)
  const overdueTasks = pendingTasks.filter(t => t.due_date && t.due_date < today)
  const upcomingReminders = reminders
    .filter(r => !r.completed && r.remind_at >= new Date().toISOString())
    .slice(0, 5)

  return (
    <div className="page">
      <h1>Good {getGreeting()}, {user?.username}</h1>
      <p className="date-label">
        {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </p>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h2>Today's Meetings</h2>
            <Link to="/meetings">View all</Link>
          </div>
          {todayMeetings.length === 0
            ? <p className="empty">No meetings today</p>
            : todayMeetings.map(m => (
              <div key={m.id} className="list-item">
                <strong>{m.title}</strong>
                <span>{m.time} · {m.duration}min</span>
              </div>
            ))
          }
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Tasks</h2>
            <Link to="/tasks">View all</Link>
          </div>
          <div className="stat-row">
            <div className="stat">
              <span className="stat-num">{pendingTasks.length}</span>
              <span>Pending</span>
            </div>
            <div className="stat">
              <span className="stat-num overdue">{overdueTasks.length}</span>
              <span>Overdue</span>
            </div>
            <div className="stat">
              <span className="stat-num done">{tasks.filter(t => t.completed).length}</span>
              <span>Done</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Upcoming Reminders</h2>
            <Link to="/reminders">View all</Link>
          </div>
          {upcomingReminders.length === 0
            ? <p className="empty">No upcoming reminders</p>
            : upcomingReminders.map(r => (
              <div key={r.id} className="list-item">
                <strong>{r.title}</strong>
                <span>{new Date(r.remind_at).toLocaleString()}</span>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  )
}