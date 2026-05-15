import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiGet, apiPost, apiPut, apiDelete } from '../api'

const empty = { title: '', description: '', due_date: '', priority: 'medium' }

export default function Tasks() {
  const { token } = useAuth()
  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('all')

  useEffect(() => { apiGet('/tasks', token).then(setTasks) }, [token])

  const openNew = () => { setForm(empty); setEditing(null); setShowForm(true) }
  const close = () => setShowForm(false)

  const save = async (e) => {
    e.preventDefault()
    if (editing) {
      const task = tasks.find(t => t.id === editing)
      await apiPut(`/tasks/${editing}`, { ...form, completed: task.completed }, token)
      setTasks(tasks.map(t => t.id === editing ? { ...t, ...form } : t))
    } else {
      const data = await apiPost('/tasks', form, token)
      setTasks([...tasks, data])
    }
    close()
  }

  const toggle = async (task) => {
    await apiPut(`/tasks/${task.id}`, { ...task, completed: !task.completed }, token)
    setTasks(tasks.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t))
  }

  const edit = (t) => {
    setForm({ title: t.title, description: t.description || '', due_date: t.due_date || '', priority: t.priority })
    setEditing(t.id)
    setShowForm(true)
  }

  const remove = async (id) => {
    await apiDelete(`/tasks/${id}`, token)
    setTasks(tasks.filter(t => t.id !== id))
  }

  const today = new Date().toISOString().split('T')[0]
  const filtered = tasks.filter(t => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  return (
    <div className="page">
      <div className="page-header">
        <h1>Tasks</h1>
        <button onClick={openNew}>+ New Task</button>
      </div>

      <div className="filter-tabs">
        {['all', 'active', 'completed'].map(f => (
          <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={close}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editing ? 'Edit Task' : 'New Task'}</h2>
            <form onSubmit={save}>
              <input placeholder="Title" value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })} required />
              <textarea placeholder="Description" value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })} />
              <input type="date" value={form.due_date}
                onChange={e => setForm({ ...form, due_date: e.target.value })} />
              <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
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
        {filtered.length === 0 && <p className="empty">No tasks here.</p>}
        {filtered.map(t => (
          <div key={t.id} className={`card list-card ${t.completed ? 'completed' : ''}`}>
            <input type="checkbox" checked={t.completed} onChange={() => toggle(t)} />
            <div className="list-card-main">
              <h3>{t.title}</h3>
              {t.description && <p className="description">{t.description}</p>}
              <div className="task-meta">
                <span className={`priority ${t.priority}`}>{t.priority}</span>
                {t.due_date && (
                  <span className={t.due_date < today && !t.completed ? 'overdue' : ''}>
                    {t.due_date < today && !t.completed ? 'Overdue: ' : 'Due: '}{t.due_date}
                  </span>
                )}
              </div>
            </div>
            <div className="list-card-actions">
              <button onClick={() => edit(t)}>Edit</button>
              <button className="danger" onClick={() => remove(t.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}