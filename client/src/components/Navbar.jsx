import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="sidebar">
      <div className="sidebar-header">
        <h2>WorkManager</h2>
        <span className="user-name">{user?.username}</span>
      </div>
      <ul className="nav-links">
        <li><NavLink to="/" end>Dashboard</NavLink></li>
        <li><NavLink to="/meetings">Meetings</NavLink></li>
        <li><NavLink to="/schedule">Schedule</NavLink></li>
        <li><NavLink to="/tasks">Tasks</NavLink></li>
        <li><NavLink to="/reminders">Reminders</NavLink></li>
      </ul>
      <button className="logout-btn" onClick={handleLogout}>Logout</button>
    </nav>
  )
}