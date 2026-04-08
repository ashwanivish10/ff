import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Search, Bell, User, LayoutDashboard, BookOpen, Heart, CalendarDays, Activity, Settings, LogOut, Mic, Camera, Sparkles, Trophy, Flame, PlusCircle, Clock, ChevronRight, Loader2, Trash2, X, TrendingUp, Zap, Star, ChefHat } from 'lucide-react'
import './DashboardPage.css'

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [ingredients, setIngredients] = useState(['paneer', 'rice', 'tomato'])
  const [inputVal, setInputVal] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [savedRecipes, setSavedRecipes] = useState([])
  const [loadingSaved, setLoadingSaved] = useState(false)
  const [activities, setActivities] = useState([])
  const [mealPlan] = useState({
    Monday: { breakfast: 'Oats Bowl', lunch: 'Paneer Tikka', dinner: 'Quinoa Salad' },
    Tuesday: { breakfast: 'Smoothie Bowl', lunch: 'Rice & Dal', dinner: 'Grilled Chicken' },
    Wednesday: { breakfast: 'Toast & Eggs', lunch: 'Pasta Primavera', dinner: 'Salmon Bowl' },
    Thursday: { breakfast: 'Pancakes', lunch: 'Mushroom Risotto', dinner: 'Stir Fry' },
    Friday: { breakfast: 'Granola Yogurt', lunch: 'Burrito Bowl', dinner: 'Pizza' },
    Saturday: { breakfast: 'French Toast', lunch: 'Thai Curry', dinner: 'Grilled Paneer' },
    Sunday: { breakfast: 'Idli Sambar', lunch: 'Biryani', dinner: 'Soup & Bread' },
  })
  const { user, token, logout } = useAuth()
  const navigate = useNavigate()

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return { text: 'Good Morning', emoji: '☀️' }
    if (hour < 17) return { text: 'Good Afternoon', emoji: '🌤️' }
    if (hour < 21) return { text: 'Good Evening', emoji: '🌅' }
    return { text: 'Good Night', emoji: '🌙' }
  }

  const greeting = getGreeting()

  const sidebarItems = [
    { icon: <LayoutDashboard size={18} />, label: 'Dashboard', key: 'dashboard' },
    { icon: <BookOpen size={18} />, label: 'My Recipes', key: 'my-recipes' },
    { icon: <Heart size={18} />, label: 'Saved Recipes', key: 'saved-recipes' },
    { icon: <CalendarDays size={18} />, label: 'Meal Planner', key: 'meal-planner' },
    { icon: <Activity size={18} />, label: 'Nutrition Tracker', key: 'nutrition' },
    { icon: <Settings size={18} />, label: 'Settings', key: 'settings' },
  ]

  const stats = [
    { icon: <Trophy size={22} />, label: 'Total Recipes', value: '24', color: '#FF6B00', gradient: 'linear-gradient(135deg, #FFF5EB, #FFE4CC)' },
    { icon: <Heart size={22} />, label: 'Saved', value: String(savedRecipes.length), color: '#FF6B8A', gradient: 'linear-gradient(135deg, #FFF0F3, #FFD6E0)' },
    { icon: <TrendingUp size={22} />, label: 'Weekly Activity', value: String(activities.length), color: '#4ECDC4', gradient: 'linear-gradient(135deg, #E8FFF6, #C8F7ED)' },
    { icon: <Flame size={22} />, label: 'Calories Today', value: '1,840', color: '#A855F7', gradient: 'linear-gradient(135deg, #F5F0FF, #E9DEFF)' },
  ]

  const recentRecipes = [
    { name: 'Paneer Tikka Bowl', img: '/images/paneer-tikka.png', rating: 4.8, tags: ['High Protein', '30 min'] },
    { name: 'Quinoa Greek Salad', img: '/images/quinoa-salad.png', rating: 4.5, tags: ['Low Carb', '15 min'] },
    { name: 'Classic Tomato Soup', img: '/images/power-plate.png', rating: 4.2, tags: ['Comfort', '🔥'] },
  ]

  const recommendedRecipes = [
    { name: 'Protein Power Plate', img: '/images/power-plate.png', badge: 'TOP PICK', badgeColor: '#FF6B00', calories: '450 kcal', protein: '42g' },
    { name: 'Miso Glazed Salmon Bowl', img: '/images/salmon-bowl.png', badge: 'BEST FOR RECOVERY', badgeColor: '#2D8B4E', calories: '380 kcal', protein: '35g' },
    { name: 'Lentil & Kale Power Salad', img: '/images/quinoa-salad.png', badge: 'LOW GLYCEMIC', badgeColor: '#4ECDC4', calories: '320 kcal', protein: '28g' },
  ]

  const quickIngredients = ['🧅 Onion', '🧄 Garlic', '🫚 Ginger', '🌶️ Chilli', '🫒 Oil', '🧈 Butter']
  const filters = ['All', 'Gym Diet 💪', 'Healthy 🥗', 'Quick ⚡']

  // Fetch activities on mount and when dashboard tab is selected
  useEffect(() => {
    if (token) fetchActivities()
  }, [token])

  useEffect(() => {
    if (activeTab === 'saved-recipes' && token) fetchSavedRecipes()
    if (activeTab === 'dashboard' && token) fetchActivities()
  }, [activeTab])

  const fetchActivities = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/activities', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.activities) setActivities(data.activities)
    } catch (err) {
      console.error('Error fetching activities:', err)
    }
  }

  const fetchSavedRecipes = async () => {
    setLoadingSaved(true)
    try {
      const res = await fetch('http://localhost:5000/api/recipes/saved', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.recipes) setSavedRecipes(data.recipes)
    } catch (err) {
      console.error('Error fetching saved recipes:', err)
    } finally {
      setLoadingSaved(false)
    }
  }

  const addIngredient = (name) => {
    const clean = name.replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+/u, '').trim().toLowerCase()
    if (clean && !ingredients.includes(clean)) {
      setIngredients([...ingredients, clean])
    }
    setInputVal('')
  }

  const removeIngredient = (name) => {
    setIngredients(ingredients.filter(i => i !== name))
  }

  const handleGenerateRecipe = async () => {
    if (ingredients.length === 0) { setError('Add at least one ingredient'); return }
    setLoading(true); setError('')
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
      setError('Cannot connect to backend. Make sure Flask is running on port 5000.')
    } finally {
      setLoading(false)
    }
  }

  const openSavedRecipe = (recipe) => {
    localStorage.setItem('generatedRecipe', JSON.stringify(recipe))
    navigate('/recipe')
  }

  const chipColors = ['orange', 'green', 'gray']

  // ===== RENDER CONTENT PANELS =====

  const renderDashboard = () => (
    <>
      {/* Welcome Banner */}
      <section className="welcome-banner animate-section">
        <div className="welcome-left">
          <span className="greeting-label">{greeting.emoji} {greeting.text}</span>
          <h1 className="welcome-name">{user?.name?.split(' ')[0] || 'Chef'}</h1>
          <p className="welcome-sub">What would you like to cook today?</p>
        </div>
        <div className="welcome-right">
          <div className="progress-circles">
            {[
              { pct: 0.75, val: '75%', label: 'CALORIES', color: '#FF6B00' },
              { pct: 0.45, val: '45%', label: 'PROTEIN', color: '#FF6B8A' },
              { pct: 0.6, val: '60%', label: 'CARBS', color: '#4ECDC4' }
            ].map((r, i) => (
              <div key={i} className="progress-ring">
                <svg viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="26" fill="none" stroke="#F0F0F0" strokeWidth="5" />
                  <circle cx="32" cy="32" r="26" fill="none" stroke={r.color} strokeWidth="5"
                    strokeDasharray={`${r.pct * 163.36} ${163.36}`} strokeLinecap="round"
                    transform="rotate(-90 32 32)" className="ring-animated" />
                </svg>
                <span className="ring-value">{r.val}</span>
                <span className="ring-label" style={{ color: r.color }}>{r.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Recipe Generator */}
      <section className="ai-generator-section animate-section" style={{ animationDelay: '0.1s' }}>
        <div className="generator-header">
          <div className="generator-title-row">
            <Sparkles size={20} className="sparkle-icon" />
            <h3>AI Recipe Generator</h3>
          </div>
          <p className="generator-subtitle">Add your ingredients and let AI create a recipe for you</p>
        </div>
        <div className="generator-body">
          <div className="dash-ingredient-bar">
            <div className="dash-chips">
              {ingredients.map((ing, i) => (
                <span key={ing} className={`ingredient-chip ${chipColors[i % 3]}`}>
                  {ing} <span className="remove-btn" onClick={() => removeIngredient(ing)}>×</span>
                </span>
              ))}
            </div>
            <input type="text" placeholder="Type ingredient and press Enter..." value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addIngredient(inputVal)} id="dash-ingredient-input" />
            <div className="dash-input-icons">
              <button className="input-icon-btn"><Mic size={16} /></button>
              <button className="input-icon-btn"><Camera size={16} /></button>
            </div>
          </div>
          <div className="quick-add-row">
            <span className="quick-label">Quick Add:</span>
            {quickIngredients.map(q => (
              <button key={q} className="quick-chip" onClick={() => addIngredient(q)}>{q}</button>
            ))}
          </div>
          <button className="generate-btn" id="generate-recipe-btn" onClick={handleGenerateRecipe} disabled={loading}>
            {loading ? <><Loader2 size={18} className="spin-icon" /> Generating Recipe...</> : <><Sparkles size={18} /> Generate Recipe</>}
          </button>
        </div>
        {error && <p className="dash-error-msg">{error}</p>}
      </section>

      {/* Stats Grid */}
      <section className="stats-section animate-section" style={{ animationDelay: '0.2s' }}>
        {stats.map((s, i) => (
          <div key={i} className="stat-card" onClick={() => {
            if (s.label === 'Saved') setActiveTab('saved-recipes')
            else if (s.label === 'Weekly Activity') setActiveTab('nutrition')
          }}>
            <div className="stat-icon-wrap" style={{ background: s.gradient, color: s.color }}>
              {s.icon}
            </div>
            <div className="stat-info">
              <span className="stat-label">{s.label}</span>
              <span className="stat-value">{s.value}</span>
            </div>
            <div className="stat-trend" style={{ color: s.color }}>
              <TrendingUp size={14} />
            </div>
          </div>
        ))}
      </section>

      {/* Recent Recipes + Activity */}
      <section className="recipes-activity-section animate-section" style={{ animationDelay: '0.3s' }}>
        <div className="recent-recipes-panel">
          <div className="panel-header">
            <div>
              <h3>Your Recent Recipes</h3>
              <p className="panel-subtitle">Recipes you've generated recently</p>
            </div>
            <button className="view-all-link" onClick={() => setActiveTab('my-recipes')}>View all <ChevronRight size={14} /></button>
          </div>
          <div className="recent-recipes-grid">
            {recentRecipes.map((r, i) => (
              <Link to="/recipe" key={i} className="recent-recipe-card">
                <div className="recipe-card-img">
                  <img src={r.img} alt={r.name} />
                  <span className="recipe-rating"><Star size={10} /> {r.rating}</span>
                </div>
                <div className="recipe-card-body">
                  <h4>{r.name}</h4>
                  <div className="recipe-tags">
                    {r.tags.map((t, j) => <span key={j} className="recipe-tag">{t}</span>)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="activity-panel">
          <div className="activity-header">
            <Clock size={16} />
            <h3>Recent Activity</h3>
          </div>
          <div className="activity-list">
            {activities.length === 0 ? (
              <div className="empty-activity">
                <Zap size={24} />
                <p>No activity yet. Generate or save a recipe to see activity here!</p>
              </div>
            ) : (
              activities.slice(0, 5).map((a, i) => (
                <div key={i} className="activity-item">
                  <div className="activity-icon" style={{ background: `${a.color}15`, color: a.color }}>{a.icon}</div>
                  <div className="activity-text">
                    <span>{a.action} <strong style={{ color: a.color }}>{a.item}</strong></span>
                    <span className="activity-time">{a.time}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Recommended */}
      <section className="recommended-section animate-section" style={{ animationDelay: '0.4s' }}>
        <div className="panel-header">
          <div>
            <h3>Recommended For You</h3>
            <p className="panel-subtitle">Based on your Muscle Gain goal</p>
          </div>
          <div className="filter-pills">
            {filters.map(f => (
              <button key={f} className={`filter-pill ${activeFilter === f ? 'active' : ''}`} onClick={() => setActiveFilter(f)}>{f}</button>
            ))}
          </div>
        </div>
        <div className="recommended-grid">
          {recommendedRecipes.map((r, i) => (
            <Link to="/recipe" key={i} className="recommended-card">
              <div className="recommended-img">
                <img src={r.img} alt={r.name} />
                <span className="rec-badge" style={{ background: r.badgeColor }}>{r.badge}</span>
              </div>
              <div className="recommended-body">
                <h4>{r.name}</h4>
                <div className="rec-macros">
                  <div className="macro-item">
                    <span className="macro-label">CALORIES</span>
                    <span className="macro-value">{r.calories}</span>
                  </div>
                  <div className="macro-item">
                    <span className="macro-label">PROTEIN</span>
                    <span className="macro-value">{r.protein}</span>
                  </div>
                  <button className="add-recipe-btn"><PlusCircle size={22} /></button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Nutrition Summary */}
      <section className="nutrition-summary animate-section" style={{ animationDelay: '0.5s' }}>
        <div className="nutrition-summary-left">
          <h3>Today&apos;s Nutrition</h3>
          <p>You have <strong style={{ color: '#FF6B00' }}>450 kcal</strong> remaining to hit your daily goal.</p>
          <button className="detail-log-link" onClick={() => setActiveTab('nutrition')}>View Detailed Log <ChevronRight size={14} /></button>
        </div>
        <div className="nutrition-rings">
          {[
            { value: '1550', unit: 'KCAL', label: 'Calories', color: '#FF6B00', pct: 0.75 },
            { value: '90g', unit: 'LEFT', label: 'Protein', color: '#FF6B8A', pct: 0.45 },
            { value: '120g', unit: 'LEFT', label: 'Carbs', color: '#4ECDC4', pct: 0.6 },
            { value: '15g', unit: 'LEFT', label: 'Fats', color: '#A855F7', pct: 0.85 },
          ].map((n, i) => (
            <div key={i} className="nutrition-ring-item">
              <svg viewBox="0 0 64 64" className="nutrition-ring-svg">
                <circle cx="32" cy="32" r="26" fill="none" stroke="#F0F0F0" strokeWidth="5" />
                <circle cx="32" cy="32" r="26" fill="none" stroke={n.color} strokeWidth="5"
                  strokeDasharray={`${n.pct * 163.36} ${163.36}`} strokeLinecap="round"
                  transform="rotate(-90 32 32)" className="ring-animated" />
              </svg>
              <div className="nutrition-ring-text">
                <span className="nrt-value" style={{ color: n.color }}>{n.value}</span>
                <span className="nrt-unit">{n.unit}</span>
              </div>
              <span className="nrt-label">{n.label}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  )

  const renderMyRecipes = () => (
    <section className="panel-page">
      <h2>My Recipes</h2>
      <p className="panel-desc">Recipes you&apos;ve generated using FlavorFusion AI</p>
      <div className="my-recipes-grid">
        {recentRecipes.map((r, i) => (
          <div key={i} className="my-recipe-card" onClick={() => navigate('/recipe')}>
            <img src={r.img} alt={r.name} />
            <div className="my-recipe-info">
              <h4>{r.name}</h4>
              <div className="recipe-tags">
                {r.tags.map((t, j) => <span key={j} className="recipe-tag">{t}</span>)}
              </div>
              <span className="recipe-rating-sm">⭐ {r.rating}</span>
            </div>
          </div>
        ))}
        {recommendedRecipes.map((r, i) => (
          <div key={`rec-${i}`} className="my-recipe-card" onClick={() => navigate('/recipe')}>
            <img src={r.img} alt={r.name} />
            <div className="my-recipe-info">
              <h4>{r.name}</h4>
              <div className="recipe-tags">
                <span className="recipe-tag">{r.calories}</span>
                <span className="recipe-tag">{r.protein}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )

  const renderSavedRecipes = () => (
    <section className="panel-page">
      <h2>Saved Recipes</h2>
      <p className="panel-desc">Your favorite recipes saved from AI generation</p>
      {loadingSaved ? (
        <div className="loading-panel"><Loader2 size={24} className="spin-icon" /> Loading saved recipes...</div>
      ) : savedRecipes.length === 0 ? (
        <div className="empty-panel">
          <Heart size={48} strokeWidth={1.5} />
          <h3>No saved recipes yet</h3>
          <p>Generate a recipe and click &quot;Save Recipe&quot; to see it here!</p>
          <button className="btn-primary" onClick={() => setActiveTab('dashboard')}>
            <Sparkles size={16} /> Go Generate
          </button>
        </div>
      ) : (
        <div className="saved-recipes-list">
          {savedRecipes.map((item, i) => (
            <div key={i} className="saved-recipe-row" onClick={() => openSavedRecipe(item.recipe)}>
              <div className="saved-recipe-info">
                <h4>{item.recipe.name}</h4>
                <div className="saved-recipe-meta">
                  <span>🕐 {item.recipe.time}</span>
                  <span>🔥 {item.recipe.nutrition?.calories} kcal</span>
                  <span>📊 {item.recipe.difficulty}</span>
                </div>
                <div className="recipe-tags">
                  {(item.recipe.tags || []).slice(0, 3).map((t, j) => <span key={j} className="recipe-tag">{t}</span>)}
                </div>
              </div>
              <span className="saved-date">Saved {new Date(item.saved_at).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )

  const renderMealPlanner = () => (
    <section className="panel-page">
      <h2>Meal Planner</h2>
      <p className="panel-desc">Plan your meals for the week ahead</p>
      <div className="meal-planner-grid">
        {Object.entries(mealPlan).map(([day, meals]) => (
          <div key={day} className="meal-day-card">
            <h4 className="meal-day-title">{day}</h4>
            <div className="meal-slot">
              <span className="meal-time">🌅 Breakfast</span>
              <span className="meal-name">{meals.breakfast}</span>
            </div>
            <div className="meal-slot">
              <span className="meal-time">☀️ Lunch</span>
              <span className="meal-name">{meals.lunch}</span>
            </div>
            <div className="meal-slot">
              <span className="meal-time">🌙 Dinner</span>
              <span className="meal-name">{meals.dinner}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )

  const renderNutrition = () => {
    const nutrients = [
      { label: 'Calories', current: 1550, goal: 2000, color: '#FF6B00', unit: 'kcal' },
      { label: 'Protein', current: 85, goal: 150, color: '#FF6B8A', unit: 'g' },
      { label: 'Carbs', current: 180, goal: 250, color: '#4ECDC4', unit: 'g' },
      { label: 'Fats', current: 55, goal: 65, color: '#A855F7', unit: 'g' },
      { label: 'Fiber', current: 18, goal: 30, color: '#F59E0B', unit: 'g' },
      { label: 'Sugar', current: 32, goal: 50, color: '#F472B6', unit: 'g' },
    ]
    return (
      <section className="panel-page">
        <h2>Nutrition Tracker</h2>
        <p className="panel-desc">Track your daily nutrition intake</p>
        <div className="nutrition-tracker-grid">
          {nutrients.map((n, i) => {
            const pct = Math.min((n.current / n.goal) * 100, 100)
            return (
              <div key={i} className="nutrient-card">
                <div className="nutrient-header">
                  <span className="nutrient-label">{n.label}</span>
                  <span className="nutrient-value" style={{ color: n.color }}>{n.current}{n.unit}</span>
                </div>
                <div className="nutrient-bar-bg">
                  <div className="nutrient-bar-fill" style={{ width: `${pct}%`, background: n.color }} />
                </div>
                <div className="nutrient-footer">
                  <span>{Math.round(pct)}%</span>
                  <span>Goal: {n.goal}{n.unit}</span>
                </div>
              </div>
            )
          })}
        </div>
        <div className="nutrition-log">
          <h3>Today&apos;s Food Log</h3>
          <div className="food-log-list">
            {[
              { meal: 'Breakfast', food: 'Oats with Banana & Honey', cal: 320, time: '8:30 AM' },
              { meal: 'Snack', food: 'Greek Yogurt + Almonds', cal: 180, time: '11:00 AM' },
              { meal: 'Lunch', food: 'Paneer Tikka Bowl with Rice', cal: 550, time: '1:00 PM' },
              { meal: 'Snack', food: 'Apple + Peanut Butter', cal: 200, time: '4:30 PM' },
              { meal: 'Dinner', food: 'Grilled Chicken Salad', cal: 300, time: '8:00 PM' },
            ].map((entry, i) => (
              <div key={i} className="food-log-item">
                <div className="food-log-meal">{entry.meal}</div>
                <div className="food-log-details">
                  <span className="food-log-name">{entry.food}</span>
                  <span className="food-log-time">{entry.time}</span>
                </div>
                <span className="food-log-cal">{entry.cal} kcal</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  const renderSettings = () => (
    <section className="panel-page">
      <h2>Settings</h2>
      <p className="panel-desc">Manage your account and preferences</p>
      <div className="settings-sections">
        <div className="settings-card">
          <h3>👤 Profile</h3>
          <div className="settings-field">
            <label>Name</label>
            <input type="text" defaultValue={user?.name || ''} className="settings-input" />
          </div>
          <div className="settings-field">
            <label>Email</label>
            <input type="email" defaultValue={user?.email || ''} className="settings-input" disabled />
          </div>
          <button className="btn-primary settings-save">Save Changes</button>
        </div>
        <div className="settings-card">
          <h3>🎯 Dietary Preferences</h3>
          <div className="pref-chips">
            {['Vegetarian', 'Vegan', 'Keto', 'Gluten Free', 'High Protein', 'Low Carb', 'Dairy Free'].map((p, i) => (
              <button key={i} className={`pref-chip ${i < 2 ? 'active' : ''}`}>{p}</button>
            ))}
          </div>
        </div>
        <div className="settings-card">
          <h3>🎨 Appearance</h3>
          <div className="settings-field">
            <label>Theme</label>
            <select className="settings-input">
              <option>Light</option>
              <option>Dark</option>
              <option>System</option>
            </select>
          </div>
        </div>
        <div className="settings-card danger">
          <h3>⚠️ Danger Zone</h3>
          <p>Permanently delete your account and all data.</p>
          <button className="btn-danger">Delete Account</button>
        </div>
      </div>
    </section>
  )

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard()
      case 'my-recipes': return renderMyRecipes()
      case 'saved-recipes': return renderSavedRecipes()
      case 'meal-planner': return renderMealPlanner()
      case 'nutrition': return renderNutrition()
      case 'settings': return renderSettings()
      default: return renderDashboard()
    }
  }

  return (
    <div className="dashboard-page">
      {/* Sidebar */}
      <aside className="sidebar" id="sidebar">
        <button className="sidebar-logo" onClick={() => setActiveTab('dashboard')}>
          <div className="sidebar-logo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L15 8H9L12 2Z"/>
              <path d="M5 12H19"/>
              <path d="M7 12V18C7 19.1 7.9 20 9 20H15C16.1 20 17 19.1 17 18V12"/>
            </svg>
          </div>
          <span className="logo-text">FlavorFusion</span>
        </button>

        <nav className="sidebar-nav">
          {sidebarItems.map((item) => (
            <button
              key={item.key}
              className={`sidebar-item ${activeTab === item.key ? 'active' : ''}`}
              onClick={() => setActiveTab(item.key)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-user-info">
          <div className="sidebar-avatar">{user?.name?.charAt(0).toUpperCase() || 'U'}</div>
          <div className="sidebar-user-details">
            <span className="sidebar-user-name">{user?.name || 'User'}</span>
            <span className="sidebar-user-email">{user?.email || ''}</span>
          </div>
        </div>

        <button onClick={() => { logout(); navigate('/login'); }} className="sidebar-signout">
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div className="search-bar">
            <Search size={18} />
            <input type="text" placeholder="Search recipes, ingredients, or meal plans..." id="dashboard-search" />
          </div>
          <div className="header-actions">
            <button className="icon-btn notification-btn">
              <Bell size={20} />
              <span className="notif-dot"></span>
            </button>
            <button className="icon-btn avatar-btn">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </button>
          </div>
        </header>

        {renderContent()}
      </main>
    </div>
  )
}
