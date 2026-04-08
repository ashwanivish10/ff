import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mic, Camera, ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import './LandingPage.css'

export default function LandingPage() {
  const [ingredients, setIngredients] = useState(['paneer', 'rice', 'tomato'])
  const [inputVal, setInputVal] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { token } = useAuth()
  const navigate = useNavigate()
  const addOns = ['Garlic', 'Onion', 'Ginger', 'Chillies']

  const addIngredient = (name) => {
    if (name && !ingredients.includes(name.toLowerCase())) {
      setIngredients([...ingredients, name.toLowerCase()])
    }
    setInputVal('')
  }

  const removeIngredient = (name) => {
    setIngredients(ingredients.filter(i => i !== name))
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      addIngredient(inputVal)
    }
  }

  const handleCookNow = async () => {
    if (!token) {
      navigate('/login')
      return
    }
    if (ingredients.length === 0) {
      setError('Please add at least one ingredient')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('http://localhost:5000/api/generate-recipe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ ingredients }),
      })
      const data = await res.json()
      if (data.success && data.recipe) {
        localStorage.setItem('generatedRecipe', JSON.stringify(data.recipe))
        navigate('/recipe')
      } else {
        setError(data.error || 'Failed to generate recipe')
      }
    } catch (err) {
      setError('Cannot connect to backend. Make sure Flask server is running on port 5000.')
    } finally {
      setLoading(false)
    }
  }

  const chipColors = ['orange', 'green', 'gray']

  return (
    <div className="landing-page">
      <Navbar />
      <div className="landing-bg">
        {/* Floating food icons */}
        <div className="food-icon fi-1">🍴</div>
        <div className="food-icon fi-2">🍔</div>
        <div className="food-icon fi-3">🍔</div>
        <div className="food-icon fi-4">🍕</div>
        <div className="food-icon fi-5">🍳</div>
        <div className="food-icon fi-6">🥘</div>
        <div className="food-icon fi-7">🍝</div>
        <div className="food-icon fi-8">🥡</div>

        <div className="landing-card animate-fade-in-up" id="cook-card">
          <div className="landing-logo">
            <div className="logo-icon-large">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L15 8H9L12 2Z"/>
                <path d="M5 12H19"/>
                <path d="M7 12V18C7 19.1 7.9 20 9 20H15C16.1 20 17 19.1 17 18V12"/>
              </svg>
            </div>
          </div>
          <h1 className="landing-title">FlavorFusion</h1>
          <p className="landing-subtitle">What&apos;s in your kitchen today?</p>

          <div className="ingredient-input-box">
            <div className="chips-row">
              {ingredients.map((ing, i) => (
                <span key={ing} className={`ingredient-chip ${chipColors[i % 3]}`}>
                  {ing} <span className="remove-btn" onClick={() => removeIngredient(ing)}>×</span>
                </span>
              ))}
            </div>
            <div className="input-row">
              <input
                type="text"
                placeholder="Enter ingredients you have..."
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={handleKeyDown}
                id="ingredient-input"
              />
              <button className="input-icon-btn" aria-label="Voice input"><Mic size={18} /></button>
              <button className="input-icon-btn" aria-label="Camera input"><Camera size={18} /></button>
            </div>
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button
            className="cook-now-btn"
            id="cook-now-btn"
            onClick={handleCookNow}
            disabled={loading}
          >
            {loading ? (
              <><Loader2 size={20} className="spin-icon" /> GENERATING...</>
            ) : !token ? (
              <>SIGN IN TO COOK 🔒</>
            ) : (
              <>COOK NOW <ArrowRight size={20} /></>
            )}
          </button>

          <div className="popular-addons">
            <span className="addons-label">POPULAR ADD-ONS</span>
            <div className="addons-list">
              {addOns.map(a => (
                <button key={a} className="addon-pill" onClick={() => addIngredient(a)}>+ {a}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
