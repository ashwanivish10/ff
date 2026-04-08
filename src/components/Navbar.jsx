import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Bookmark, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleSignOut = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <div className="logo-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L15 8H9L12 2Z"/>
              <path d="M5 12H19"/>
              <path d="M7 12V18C7 19.1 7.9 20 9 20H15C16.1 20 17 19.1 17 18V12"/>
            </svg>
          </div>
          <span className="logo-text">FlavorFusion</span>
        </Link>

        <div className="navbar-links">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
          <Link to="/cook" className={`nav-link ${location.pathname === '/cook' ? 'active' : ''}`}>My Cookbook</Link>
          <Link to="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>Dashboard</Link>
          <Link to="/" className="nav-link">Help Center</Link>
        </div>

        <div className="navbar-actions">
          <button className="icon-btn" aria-label="Bookmarks">
            <Bookmark size={20} />
          </button>
          <button className="icon-btn" aria-label="Profile">
            <User size={20} />
          </button>
          {user ? (
            <button onClick={handleSignOut} className="sign-out-btn">Sign Out</button>
          ) : (
            <Link to="/login" className="sign-out-btn">Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  )
}
