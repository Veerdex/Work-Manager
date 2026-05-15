import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiGet, apiPost, apiPut, apiDelete } from '../api'

const empty = { title: '', description: '', remind_at: '', recurring: '' }

export default function Reminders() {
  const { token } = useAuth()
  const [reminders, setReminders] = useState([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => { apiGet('/reminders', token).then(setReminders) }, [token])

  const openNew = () => { setForm(empty); setEditing(null); setShowForm(true) }
  const close = () => setShowForm(false)

  const save = async (e) => {
    e.preventDefault()
    if (editing) {
      const r = reminders.find(r => r.id === editing)
      await apiPut(`/reminders/${editing}`, { ...form, completed: r.completed }, token)
      setReminders(reminders.map(r => r.id === editing ? { ...r, ...form } : r))
    } else {
      const data = await apiPost('/reminders', form, token)
      setReminders([...reminders, data])
    }
    close()
  }

  const toggle = async (r) => {
    await apiPut(`/reminders/${r.id}`, { ...r, completed: !r.completed }, token)
    setReminders(reminders.map(rem => rem.id === r.id ? { ...rem, completed: !rem.completed } : rem))
  }

  const edit = (r) => {
    setForm({ title: r.title, description: r.description || '', remind_at: r.remind_at?.slice(0, 16) || '', recurring: r.recurring || '' })
    setEditing(r.id)
    setShowForm(true)
  }

  const remove = async (id) => {
    await apiDelete(`/reminders/${id}`, token)
    setReminders(reminders.filter(r => r.id !== id))
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Reminders</h1>
        <button onClick={openNew}>+ New Reminder</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={close}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editing ? 'Edit Reminder' : 'New Reminder'}</h2>
            <form onSubmit={save}>
              <input placeholder="Title" value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })} required />
              <textarea placeholder="Description" value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })} />
              <input type="datetime-local" value={form.remind_at}
                onChange={e => setForm({ ...form, remind_at: e.target.value })} required />
              <select value={form.recurring} onChange={e => setForm({ ...form, recurring: e.target.value })}>
                <option value="">No recurrence</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
              <div className="form-actions">
                <button type="button" onClick={close}>Cancel</button>
                <button type="submit">{editing ? 'Save' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="list">
        {reminders.length === 0 && <p className="empty">No reminders yet.</p>}
        {reminders.map(r => (
          <div key={r.id} className={`card list-card ${r.completed ? 'completed' : ''}`}>
            <input type="checkbox" checked={r.completed} onChange={() => toggle(r)} />
            <div className="list-card-main">
              <h3>{r.title}</h3>
              {r.description && <p className="description">{r.description}</p>}
              <p>{new Date(r.remind_at).toLocaleString()}{r.recurring ? ` · Repeats ${r.recurring}` : ''}</p>
            </div>
            <div className="list-card-actions">
              <button onClick={() => edit(r)}>Edit</button>
              <button className="danger" onClick={() => remove(r.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}