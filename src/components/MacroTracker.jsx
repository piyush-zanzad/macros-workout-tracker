import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Plus, Trash2, Settings, X, PlusCircle, Award, Edit2 } from 'lucide-react';
import gsap from 'gsap';

export default function MacroTracker({ selectedDate }) {
  const { 
    currentUser, 
    foodDataset, 
    getLogForDate, 
    logFoodItem, 
    removeFoodItem, 
    addCustomFood,
    removeFoodFromDataset,
    updateFoodInDataset,
    updateGoals 
  } = useApp();

  const log = getLogForDate(selectedDate);
  const calorieGoal = currentUser ? currentUser.dailyCalorieGoal : 2000;

  // Load custom goals if saved on the user profile, else fallback to 30/50/20 calculated defaults
  const targetProtein = currentUser && currentUser.proteinGoal 
    ? currentUser.proteinGoal 
    : Math.round((calorieGoal * 0.3) / 4);

  const targetCarbs = currentUser && currentUser.carbGoal 
    ? currentUser.carbGoal 
    : Math.round((calorieGoal * 0.5) / 4);

  const targetFats = currentUser && currentUser.fatGoal 
    ? currentUser.fatGoal 
    : Math.round((calorieGoal * 0.2) / 9);

  // States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [servings, setServings] = useState(1);
  
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [newGoalInput, setNewGoalInput] = useState(calorieGoal);
  const [newProteinInput, setNewProteinInput] = useState(targetProtein);
  const [newCarbInput, setNewCarbInput] = useState(targetCarbs);
  const [newFatInput, setNewFatInput] = useState(targetFats);
  const [newWeightInput, setNewWeightInput] = useState(currentUser && currentUser.bodyWeight ? currentUser.bodyWeight : 75);

  // States for editing a food item in the database
  const [editingFood, setEditingFood] = useState(null);
  const [editFoodName, setEditFoodName] = useState('');
  const [editFoodUnit, setEditFoodUnit] = useState('');
  const [editFoodKcal, setEditFoodKcal] = useState('');
  const [editFoodP, setEditFoodP] = useState('');
  const [editFoodC, setEditFoodC] = useState('');
  const [editFoodF, setEditFoodF] = useState('');
  
  const [showCustomFoodForm, setShowCustomFoodForm] = useState(false);
  const [customFoodName, setCustomFoodName] = useState('');
  const [customFoodUnit, setCustomFoodUnit] = useState('100g');
  const [customFoodKcal, setCustomFoodKcal] = useState('');
  const [customFoodP, setCustomFoodP] = useState('');
  const [customFoodC, setCustomFoodC] = useState('');
  const [customFoodF, setCustomFoodF] = useState('');

  // Refs for animation
  const circleRef = useRef(null);
  const trackerGridRef = useRef(null);

  // Handle Search Autocomplete
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      return;
    }
    const filtered = foodDataset.filter(item => 
      item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setSearchResults(filtered);
  }, [searchQuery, foodDataset]);

  // Calculate totals
  const totalCalories = log.loggedFoods.reduce((acc, f) => acc + f.totalCalories, 0);
  const totalProtein = log.loggedFoods.reduce((acc, f) => acc + f.protein, 0);
  const totalCarbs = log.loggedFoods.reduce((acc, f) => acc + f.carbs, 0);
  const totalFats = log.loggedFoods.reduce((acc, f) => acc + f.fats, 0);

  // Circle SVG Math
  const radius = 72;
  const stroke = 8;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.min(totalCalories / calorieGoal, 1);
  const strokeDashoffset = circumference - progressRatio * circumference;

  // Stagger animate trackers on day change
  useEffect(() => {
    if (!trackerGridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(trackerGridRef.current.children,
        { opacity: 0, scale: 0.95, y: 15 },
        { opacity: 1, scale: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" }
      );
    }, trackerGridRef);
    return () => ctx.revert();
  }, [selectedDate]);

  // Progress ring animation
  useEffect(() => {
    if (!circleRef.current) return;
    gsap.to(circleRef.current, {
      strokeDashoffset,
      duration: 0.8,
      ease: "power2.out"
    });
  }, [strokeDashoffset]);

  const handleSelectFood = (food) => {
    setSelectedFood(food);
    setSearchQuery(food.name);
    setSearchResults([]);
  };

  const handleLogFood = (e) => {
    e.preventDefault();
    if (!selectedFood || servings <= 0) return;
    logFoodItem(selectedDate, selectedFood, servings);
    setSearchQuery('');
    setSelectedFood(null);
    setServings(1);
  };

  const handleSaveGoal = (e) => {
    e.preventDefault();
    const g = Number(newGoalInput);
    if (g > 500 && g < 10000) {
      updateGoals(g, newProteinInput, newCarbInput, newFatInput, newWeightInput);
      setShowGoalModal(false);
    }
  };

  // Recalculates custom macro split based on weight and calorie goals
  const handleCalculateFromWeight = () => {
    const w = Number(newWeightInput) || 75;
    const cal = Number(newGoalInput) || 2000;
    
    // Protein (g) = Weight (kg) * 1.6
    const p = Math.round(w * 1.6);
    // Fat (g) = Weight (kg) * 0.8
    const f = Math.round(w * 0.8);
    
    // Remaining calories go to carbs
    const pCal = p * 4;
    const fCal = f * 9;
    const remainingCal = cal - (pCal + fCal);
    const c = Math.max(Math.round(remainingCal / 4), 0);
    
    setNewProteinInput(p);
    setNewFatInput(f);
    setNewCarbInput(c);
  };

  // Recalculates default macros inside the form (30/50/20 ratio)
  const handleRecalculateMacros = () => {
    const cal = Number(newGoalInput) || 2000;
    setNewProteinInput(Math.round((cal * 0.3) / 4));
    setNewCarbInput(Math.round((cal * 0.5) / 4));
    setNewFatInput(Math.round((cal * 0.2) / 9));
  };

  const handleStartEditFood = (food) => {
    setEditingFood(food);
    setEditFoodName(food.name);
    setEditFoodUnit(food.unit);
    setEditFoodKcal(food.calories);
    setEditFoodP(food.protein);
    setEditFoodC(food.carbs);
    setEditFoodF(food.fats);
  };

  const handleSaveEditFood = (e) => {
    e.preventDefault();
    if (!editFoodName || !editFoodUnit || !editFoodKcal || !editFoodP || !editFoodC || !editFoodF) return;
    
    updateFoodInDataset(editingFood.id, {
      name: editFoodName,
      unit: editFoodUnit,
      calories: editFoodKcal,
      protein: editFoodP,
      carbs: editFoodC,
      fats: editFoodF
    });
    
    setEditingFood(null);
    setSearchQuery('');
  };

  const handleCreateCustomFood = (e) => {
    e.preventDefault();
    if (!customFoodName || !customFoodUnit || !customFoodKcal || !customFoodP || !customFoodC || !customFoodF) {
      return;
    }
    const foodData = {
      name: customFoodName,
      unit: customFoodUnit,
      calories: customFoodKcal,
      protein: customFoodP,
      carbs: customFoodC,
      fats: customFoodF
    };
    addCustomFood(foodData);
    
    // Clear and close
    setCustomFoodName('');
    setCustomFoodUnit('100g');
    setCustomFoodKcal('');
    setCustomFoodP('');
    setCustomFoodC('');
    setCustomFoodF('');
    setShowCustomFoodForm(false);
  };

  return (
    <div ref={trackerGridRef} className="grid-dashboard" style={{ marginTop: '0.5rem' }}>
      
      {/* LEFT COLUMN: Ring progress & Food search */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Macro Overview Card */}
        <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
            <h3 style={{ fontSize: '1.15rem' }}>Daily Macro Summary</h3>
            <button 
              className="btn-secondary" 
              style={{ padding: '0.4rem', border: 'none' }}
              onClick={() => {
                setNewGoalInput(calorieGoal);
                setNewProteinInput(targetProtein);
                setNewCarbInput(targetCarbs);
                setNewFatInput(targetFats);
                setNewWeightInput(currentUser && currentUser.bodyWeight ? currentUser.bodyWeight : 75);
                setShowGoalModal(true);
              }}
            >
              <Settings size={18} color="var(--text-secondary)" />
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center', alignItems: 'center' }}>
            
            {/* SVG Progress Ring */}
            <div className="progress-container flex-center">
              <svg width="180" height="180" viewBox="0 0 180 180" style={{ transform: 'rotate(-90deg)' }}>
                {/* Background circle */}
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="transparent"
                  stroke="var(--track-bg)"
                  strokeWidth={stroke}
                />
                {/* Foreground circle */}
                <circle
                  ref={circleRef}
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="transparent"
                  stroke={totalCalories > calorieGoal ? "var(--error-color)" : "url(#calorieGradient)"}
                  strokeWidth={stroke}
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference} /* will animate */
                  strokeLinecap="round"
                  style={{
                    filter: totalCalories > calorieGoal ? "drop-shadow(var(--error-glow))" : "none",
                    transition: "stroke 0.3s ease"
                  }}
                />
                <defs>
                  <linearGradient id="calorieGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--accent-color)" />
                    <stop offset="100%" stopColor="var(--accent-secondary)" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="calorie-progress-text">
                <div className="calorie-val text-glow" style={{ 
                  color: totalCalories > calorieGoal ? 'var(--error-color)' : 'var(--accent-color)',
                  textShadow: totalCalories > calorieGoal ? 'var(--error-glow)' : 'var(--accent-glow)'
                }}>
                  {Math.round(totalCalories)}
                </div>
                <div className="calorie-label" style={{ fontSize: '0.62rem', marginBottom: '0.1rem', opacity: 0.8 }}>
                  Goal: {calorieGoal}
                </div>
                <div style={{ 
                  fontSize: '0.72rem', 
                  fontWeight: '700',
                  color: totalCalories > calorieGoal ? 'var(--error-color)' : 'var(--success-color)',
                  textShadow: totalCalories > calorieGoal ? 'var(--error-glow)' : 'var(--success-glow)'
                }}>
                  {totalCalories > calorieGoal 
                    ? `Over by ${Math.round(totalCalories - calorieGoal)}` 
                    : `${Math.round(calorieGoal - totalCalories)} left`}
                </div>
              </div>
            </div>

            {/* Macro Sliders */}
            <div style={{ flex: '1', minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              
              {/* Protein */}
              <div className="macro-bar-container">
                <div className="macro-bar-header">
                  <span style={{ color: 'var(--accent-secondary)' }}>Protein (P)</span>
                  <span>{Math.round(totalProtein)}g / {targetProtein}g</span>
                </div>
                <div className="macro-track">
                  <div 
                    className="macro-fill" 
                    style={{ 
                      width: `${Math.min((totalProtein / targetProtein) * 100, 100)}%`,
                      background: 'var(--accent-gradient-secondary)'
                    }} 
                  />
                </div>
              </div>

              {/* Carbs */}
              <div className="macro-bar-container">
                <div className="macro-bar-header">
                  <span style={{ color: 'var(--accent-color)' }}>Carbs (C)</span>
                  <span>{Math.round(totalCarbs)}g / {targetCarbs}g</span>
                </div>
                <div className="macro-track">
                  <div 
                    className="macro-fill" 
                    style={{ 
                      width: `${Math.min((totalCarbs / targetCarbs) * 100, 100)}%`,
                      background: 'var(--accent-gradient)'
                    }} 
                  />
                </div>
              </div>

              {/* Fats */}
              <div className="macro-bar-container">
                <div className="macro-bar-header">
                  <span style={{ color: '#fbbf24' }}>Fats (F)</span>
                  <span>{Math.round(totalFats)}g / {targetFats}g</span>
                </div>
                <div className="macro-track">
                  <div 
                    className="macro-fill" 
                    style={{ 
                      width: `${Math.min((totalFats / targetFats) * 100, 100)}%`,
                      background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)'
                    }} 
                  />
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Add Food Logs */}
        <div className="glass-card">
          <div className="flex-between" style={{ marginBottom: '1.2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            <h3 style={{ fontSize: '1.15rem' }}>Log Daily Nutrition</h3>
            <button 
              className="btn-secondary" 
              style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
              onClick={() => setShowCustomFoodForm(prev => !prev)}
            >
              <PlusCircle size={14} />
              <span>{showCustomFoodForm ? 'Cancel Add' : 'Create Custom Food'}</span>
            </button>
          </div>

          {/* Custom Food Creation Form */}
          {showCustomFoodForm && (
            <form onSubmit={handleCreateCustomFood} className="glass-card" style={{ background: 'rgba(255,255,255,0.01)', border: '1px dashed var(--border-color)', marginBottom: '1.5rem', padding: '1rem' }}>
              <h4 style={{ fontSize: '0.95rem', color: 'var(--accent-color)', marginBottom: '1rem' }}>Define Custom Macro Profile</h4>
              
              <div className="form-group">
                <label>Food Item Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Protein Bar"
                  value={customFoodName} 
                  onChange={(e) => setCustomFoodName(e.target.value)} 
                  required 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Serving Unit</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. 1 bar (60g)"
                    value={customFoodUnit} 
                    onChange={(e) => setCustomFoodUnit(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Calories (kcal)</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    placeholder="220"
                    value={customFoodKcal} 
                    onChange={(e) => setCustomFoodKcal(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label>Protein (g)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    className="form-input" 
                    placeholder="20"
                    value={customFoodP} 
                    onChange={(e) => setCustomFoodP(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Carbs (g)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    className="form-input" 
                    placeholder="15"
                    value={customFoodC} 
                    onChange={(e) => setCustomFoodC(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Fats (g)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    className="form-input" 
                    placeholder="5"
                    value={customFoodF} 
                    onChange={(e) => setCustomFoodF(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '0.5rem', padding: '0.6rem' }}>
                Save Food to Dataset
              </button>
            </form>
          )}

          {/* Autocomplete Search & servings */}
          <form onSubmit={handleLogFood} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="food-search-wrapper" style={{ flex: '2', minWidth: '220px', marginBottom: 0 }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Search Food Database</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Type apple, chicken, rice..."
                  style={{ width: '100%', paddingLeft: '2.5rem' }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
              </div>

              {/* Autocomplete dropdown */}
              {searchResults.length > 0 && (
                <div className="search-results">
                  {searchResults.map((item) => (
                    <div 
                      key={item.id} 
                      className="search-item" 
                      onClick={() => handleSelectFood(item)}
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <div className="search-item-info" style={{ flex: 1 }}>
                        <span className="search-item-name">{item.name}</span>
                        <span className="search-item-macros">
                          ({item.unit}) • P: {item.protein}g • C: {item.carbs}g • F: {item.fats}g
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span className="text-glow" style={{ fontWeight: 'bold', color: 'var(--accent-color)', fontSize: '0.9rem' }}>
                          {item.calories} kcal
                        </span>
                        
                        <div style={{ display: 'flex', gap: '0.15rem' }}>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ padding: '0.25rem', border: 'none', background: 'transparent', display: 'flex', alignItems: 'center' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartEditFood(item);
                            }}
                            title="Edit database item"
                          >
                            <Edit2 size={13} color="var(--accent-color)" />
                          </button>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ padding: '0.25rem', border: 'none', background: 'transparent', display: 'flex', alignItems: 'center' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`Are you sure you want to remove ${item.name} from the database?`)) {
                                removeFoodFromDataset(item.id);
                              }
                            }}
                            title="Delete database item"
                          >
                            <Trash2 size={13} color="var(--error-color)" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group" style={{ flex: '0.8', minWidth: '90px', marginBottom: 0 }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Servings</label>
              <input
                type="number"
                step="0.25"
                min="0.25"
                className="form-input"
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                required
              />
            </div>

            <button type="submit" className="btn-primary" style={{ height: '43px', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Plus size={18} />
              <span>Log Meal</span>
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT COLUMN: Today's logged meals list */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1.15rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
          Logged Meals ({log.loggedFoods.length})
        </h3>

        {log.loggedFoods.length === 0 ? (
          <div className="flex-center" style={{ flex: 1, flexDirection: 'column', color: 'var(--text-secondary)', padding: '2rem 1rem', textAlign: 'center', minHeight: '180px' }}>
            <Award size={36} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
            <p style={{ fontSize: '0.88rem' }}>No meals recorded for this day yet.</p>
            <p style={{ fontSize: '0.78rem', marginTop: '0.25rem' }}>Use the search box on the left to add foods.</p>
          </div>
        ) : (
          <div className="logged-items-grid" style={{ flex: 1 }}>
            {log.loggedFoods.map((meal) => (
              <div key={meal.id} className="list-item" style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>{meal.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                    {meal.servings} x {meal.unit} • {meal.totalCalories} kcal
                  </div>
                  <div style={{ fontSize: '0.7rem', display: 'flex', gap: '0.5rem', marginTop: '0.25rem', color: 'var(--text-secondary)' }}>
                    <span>P: <strong style={{ color: 'var(--text-primary)' }}>{meal.protein}g</strong></span>
                    <span>C: <strong style={{ color: 'var(--text-primary)' }}>{meal.carbs}g</strong></span>
                    <span>F: <strong style={{ color: 'var(--text-primary)' }}>{meal.fats}g</strong></span>
                  </div>
                </div>
                <button 
                  className="btn-secondary" 
                  style={{ border: 'none', padding: '0.25rem', color: 'var(--text-secondary)' }}
                  onClick={() => removeFoodItem(selectedDate, meal.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Goal Edit Modal */}
      {showGoalModal && (
        <div className="flex-center" style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          width: '100%', 
          height: '100%', 
          background: 'rgba(0, 0, 0, 0.75)', 
          zIndex: 100,
          backdropFilter: 'blur(5px)'
        }}>
          <div className="glass-card" style={{ width: '90%', maxWidth: '360px' }}>
            <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1.2rem' }}>
              <h3 style={{ fontSize: '1.1rem' }}>Update Calorie Goal</h3>
              <button className="btn-secondary" style={{ border: 'none', padding: '0.25rem' }} onClick={() => setShowGoalModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSaveGoal}>
              <div className="form-group">
                <label>Daily Calorie Target (kcal)</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input 
                    type="number" 
                    className="form-input" 
                    style={{ flex: 1 }}
                    value={newGoalInput} 
                    onChange={(e) => setNewGoalInput(e.target.value)} 
                    min="500" 
                    max="9999" 
                    required 
                  />
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ padding: '0.5rem 0.8rem', fontSize: '0.75rem' }}
                    onClick={handleRecalculateMacros}
                    title="Calculate macros automatically based on Calorie goal"
                  >
                    Auto-Fill
                  </button>
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label>Body Weight (kg)</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input 
                    type="number" 
                    className="form-input" 
                    style={{ flex: 1 }}
                    value={newWeightInput} 
                    onChange={(e) => setNewWeightInput(e.target.value)} 
                    placeholder="e.g. 75"
                    min="20" 
                    max="300" 
                  />
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ padding: '0.5rem 0.8rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
                    onClick={handleCalculateFromWeight}
                    title="Calculate Protein, Carbs, and Fats based on body weight formulas"
                  >
                    Calculate Macros
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', marginTop: '1rem' }}>
                <div className="form-group">
                  <label>Protein (g)</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    value={newProteinInput} 
                    onChange={(e) => setNewProteinInput(Number(e.target.value))} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Carbs (g)</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    value={newCarbInput} 
                    onChange={(e) => setNewCarbInput(Number(e.target.value))} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Fats (g)</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    value={newFatInput} 
                    onChange={(e) => setNewFatInput(Number(e.target.value))} 
                    required 
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowGoalModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1.5 }}>
                  Save Goals
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Food Macros Modal */}
      {editingFood && (
        <div className="flex-center" style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          width: '100%', 
          height: '100%', 
          background: 'rgba(0, 0, 0, 0.75)', 
          zIndex: 100,
          backdropFilter: 'blur(5px)'
        }}>
          <div className="glass-card" style={{ width: '90%', maxWidth: '380px' }}>
            <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1.2rem' }}>
              <h3 style={{ fontSize: '1.1rem' }}>Edit Database Item</h3>
              <button className="btn-secondary" style={{ border: 'none', padding: '0.25rem' }} onClick={() => setEditingFood(null)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSaveEditFood}>
              <div className="form-group">
                <label>Food Item Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={editFoodName} 
                  onChange={(e) => setEditFoodName(e.target.value)} 
                  required 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Serving Unit</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={editFoodUnit} 
                    onChange={(e) => setEditFoodUnit(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Calories (kcal)</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    value={editFoodKcal} 
                    onChange={(e) => setEditFoodKcal(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label>Protein (g)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    className="form-input" 
                    value={editFoodP} 
                    onChange={(e) => setEditFoodP(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Carbs (g)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    className="form-input" 
                    value={editFoodC} 
                    onChange={(e) => setEditFoodC(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Fats (g)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    className="form-input" 
                    value={editFoodF} 
                    onChange={(e) => setEditFoodF(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setEditingFood(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1.5 }}>
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
