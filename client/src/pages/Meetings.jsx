import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiGet, apiPost, apiPut, apiDelete } from '../api'

const empty = { title: '', description: '', date: '', time: '', duration: 60, location: '', attendees: '' }

export default function Meetings() {
  const { token } = useAuth()
  const [meetings, setMeetings] = useState([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => { apiGet('/meetings', token).then(setMeetings) }, [token])

  const openNew = () => { setForm(empty); setEditing(null); setShowForm(true) }
  const close = () => setShowForm(false)

  const save = async (e) => {
    e.preventDefault()
    const payload = { ...form, attendees: form.attendees ? form.attendees.split(',').map(s => s.trim()) : [] }
    if (editing) {
      await apiPut(`/meetings/${editing}`, payload, token)
      setMeetings(meetings.map(m => m.id === editing ? { ...m, ...payload } : m))
    } else {
      const data = await apiPost('/meetings', payload, token)
      setMeetings([...meetings, data])
    }
    close()
  }

  const edit = (m) => {
    setForm({ ...m, attendees: Array.isArray(m.attendees) ? m.attendees.join(', ') : '' })
    setEditing(m.id)
    setShowForm(true)
  }

  const remove = async (id) => {
    await apiDelete(`/meetings/${id}`, token)
    setMeetings(meetings.filter(m => m.id !== id))
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Meetings</h1>
        <button onClick={openNew}>+ New Meeting</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={close}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editing ? 'Edit Meeting' : 'New Meeting'}</h2>
            <form onSubmit={save}>
              <input placeholder="Title" value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })} required />
              <textarea placeholder="Description" value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })} />
              <div className="form-row">
                <input type="date" value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })} required />
                <input type="time" value={form.time}
                  onChange={e => setForm({ ...form, time: e.target.value })} required />
              </div>
              <input placeholder="Duration (minutes)" type="number" value={form.duration}
                onChange={e => setForm({ ...form, duration: e.target.value })} />
              <input placeholder="Location" value={form.location}
                onChange={e => setForm({ ...form, location: e.target.value })} />
              <input placeholder="Attendees (comma separated)" value={form.attendees}
                onChange={e => setForm({ ...form, attendees: e.target.value })} />
              <div className="form-actions">
                <button type="button" onClick={close}>Cancel</button>
                <button type="submit">{editing ? 'Save' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="list">
        {meetings.length === 0 && <p className="empty">No meetings yet. Create one!</p>}
        {meetings.map(m => (
          <div key={m.id} className="card list-card">
            <div className="list-card-main">
              <h3>{m.title}</h3>
              <p>{m.date} at {m.time} · {m.duration} min{m.location ? ` · ${m.location}` : ''}</p>
              {m.description && <p className="description">{m.description}</p>}
              {m.attendees?.length > 0 && (
                <p className="attendees">Attendees: {Array.isArray(m.attendees) ? m.attendees.join(', ') : m.attendees}</p>
              )}
            </div>
            <div className="list-card-actions">
              <button onClick={() => edit(m)}>Edit</button>
              <button className="danger" onClick={() => remove(m.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}