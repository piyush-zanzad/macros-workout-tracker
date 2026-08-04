import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

const DEFAULT_FOOD_DATASET = [
  { id: "1", name: "Chicken Breast", calories: 165, protein: 31, carbs: 0, fats: 3.6, unit: "100g" },
  { id: "2", name: "White Rice", calories: 130, protein: 2.7, carbs: 28, fats: 0.3, unit: "100g" },
  { id: "3", name: "Oatmeal", calories: 150, protein: 5, carbs: 27, fats: 2.5, unit: "40g" },
  { id: "4", name: "Whole Eggs", calories: 140, protein: 12, carbs: 1.2, fats: 10, unit: "2 large" },
  { id: "5", name: "Whey Protein", calories: 120, protein: 24, carbs: 3, fats: 1.5, unit: "1 scoop (30g)" },
  { id: "6", name: "Banana", calories: 105, protein: 1.3, carbs: 27, fats: 0.3, unit: "1 medium" },
  { id: "7", name: "Almonds", calories: 164, protein: 6, carbs: 6, fats: 14, unit: "1 oz (28g)" },
  { id: "8", name: "Salmon", calories: 206, protein: 22, carbs: 0, fats: 13, unit: "100g" },
  { id: "9", name: "Greek Yogurt", calories: 100, protein: 10, carbs: 3.6, fats: 5, unit: "100g" },
  { id: "10", name: "Broccoli", calories: 34, protein: 2.8, carbs: 7, fats: 0.4, unit: "100g" },
];

const INITIAL_USERS = [
  { id: "usr_101", username: "alex", password: "123", name: "Alex", dailyCalorieGoal: 2500, theme: "dark-neon" },
  { id: "usr_102", username: "sarah", password: "123", name: "Sarah", dailyCalorieGoal: 2000, theme: "sunset-gym" },
];

const INITIAL_DAILY_LOGS = {
  "usr_101": {
    "2026-08-03": {
      attendedGym: true,
      gymTime: { start: "21:00", end: "22:00", durationMinutes: 60 },
      loggedFoods: [
        { id: "log_1", foodId: "2", name: "White Rice", servings: 2, totalCalories: 260, protein: 5.4, carbs: 56, fats: 0.6, unit: "100g" },
        { id: "log_2", foodId: "1", name: "Chicken Breast", servings: 1.5, totalCalories: 247.5, protein: 46.5, carbs: 0, fats: 5.4, unit: "100g" }
      ],
      exercises: [
        { id: "ex_1", name: "Bench Press", sets: [{ reps: 10, weightKg: 80 }, { reps: 8, weightKg: 90 }] },
        { id: "ex_2", name: "Incline Dumbbell Press", sets: [{ reps: 12, weightKg: 28 }, { reps: 10, weightKg: 32 }] }
      ]
    },
    "2026-08-02": {
      attendedGym: true,
      gymTime: { start: "18:30", end: "20:00", durationMinutes: 90 },
      loggedFoods: [
        { id: "log_3", foodId: "3", name: "Oatmeal", servings: 1.5, totalCalories: 225, protein: 7.5, carbs: 40.5, fats: 3.75, unit: "40g" },
        { id: "log_4", foodId: "5", name: "Whey Protein", servings: 2, totalCalories: 240, protein: 48, carbs: 6, fats: 3, unit: "1 scoop (30g)" }
      ],
      exercises: [
        { id: "ex_3", name: "Squats", sets: [{ reps: 10, weightKg: 100 }, { reps: 10, weightKg: 100 }, { reps: 8, weightKg: 120 }] },
        { id: "ex_4", name: "Leg Press", sets: [{ reps: 12, weightKg: 200 }, { reps: 12, weightKg: 240 }] }
      ]
    },
    "2026-07-28": {
      attendedGym: true,
      gymTime: { start: "19:00", end: "20:15", durationMinutes: 75 },
      loggedFoods: [],
      exercises: [
        { id: "ex_5", name: "Deadlift", sets: [{ reps: 5, weightKg: 140 }, { reps: 5, weightKg: 150 }] }
      ]
    }
  }
};

export const AppProvider = ({ children }) => {
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('fit_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('fit_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [dailyLogs, setDailyLogs] = useState(() => {
    const saved = localStorage.getItem('fit_daily_logs');
    return saved ? JSON.parse(saved) : INITIAL_DAILY_LOGS;
  });

  const [foodDataset, setFoodDataset] = useState(() => {
    const saved = localStorage.getItem('fit_food_dataset');
    return saved ? JSON.parse(saved) : DEFAULT_FOOD_DATASET;
  });

  // Keep localStorage in sync
  useEffect(() => {
    localStorage.setItem('fit_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('fit_current_user', JSON.stringify(currentUser));
      // Inject theme into root
      document.documentElement.setAttribute('data-theme', currentUser.theme || 'dark-neon');
    } else {
      localStorage.removeItem('fit_current_user');
      document.documentElement.setAttribute('data-theme', 'dark-neon');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('fit_daily_logs', JSON.stringify(dailyLogs));
  }, [dailyLogs]);

  useEffect(() => {
    localStorage.setItem('fit_food_dataset', JSON.stringify(foodDataset));
  }, [foodDataset]);

  // Auth Operations
  const login = (username, password) => {
    const found = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
    if (found) {
      setCurrentUser(found);
      return { success: true };
    }
    return { success: false, message: "Invalid credentials" };
  };

  const signup = (name, username, password) => {
    const exists = users.some(u => u.username.toLowerCase() === username.toLowerCase());
    if (exists) {
      return { success: false, message: "Username already exists" };
    }
    const newUser = {
      id: `usr_${Date.now()}`,
      username: username.toLowerCase(),
      password,
      name,
      dailyCalorieGoal: 2000,
      theme: "dark-neon"
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const updateGoals = (calories, protein, carbs, fats, weight) => {
    if (!currentUser) return;
    const updated = { 
      ...currentUser, 
      dailyCalorieGoal: Number(calories),
      proteinGoal: Number(protein),
      carbGoal: Number(carbs),
      fatGoal: Number(fats),
      bodyWeight: Number(weight)
    };
    setCurrentUser(updated);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
  };

  const changeTheme = (newTheme) => {
    if (!currentUser) return;
    const updated = { ...currentUser, theme: newTheme };
    setCurrentUser(updated);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
  };

  // Log Accessors
  const getLogForDate = (dateStr) => {
    if (!currentUser) return null;
    const userLogs = dailyLogs[currentUser.id] || {};
    const log = userLogs[dateStr] || {};
    return {
      attendedGym: false,
      gymTime: null,
      loggedFoods: [],
      exercises: [],
      gymDecision: null,
      ...log
    };
  };

  const updateLogForDate = (dateStr, updatedLog) => {
    if (!currentUser) return;
    setDailyLogs(prev => {
      const userLogs = prev[currentUser.id] || {};
      return {
        ...prev,
        [currentUser.id]: {
          ...userLogs,
          [dateStr]: {
            ...userLogs[dateStr],
            ...updatedLog
          }
        }
      };
    });
  };

  const logGymAttendance = (dateStr, { start, end }) => {
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    let duration = (endH * 60 + endM) - (startH * 60 + startM);
    if (duration < 0) duration += 24 * 60; // Handle overnight workouts

    updateLogForDate(dateStr, {
      attendedGym: true,
      gymTime: { start, end, durationMinutes: duration },
      gymDecision: 'yes'
    });
  };

  const removeGymAttendance = (dateStr) => {
    updateLogForDate(dateStr, {
      attendedGym: false,
      gymTime: null,
      gymDecision: null
    });
  };

  const logRestDay = (dateStr) => {
    updateLogForDate(dateStr, {
      attendedGym: false,
      gymTime: null,
      gymDecision: 'no'
    });
  };

  // Meal logs
  const logFoodItem = (dateStr, foodItem, servings) => {
    const currentLog = getLogForDate(dateStr);
    const newLogItem = {
      id: `log_${Date.now()}`,
      foodId: foodItem.id,
      name: foodItem.name,
      servings: Number(servings),
      totalCalories: Number((foodItem.calories * servings).toFixed(1)),
      protein: Number((foodItem.protein * servings).toFixed(1)),
      carbs: Number((foodItem.carbs * servings).toFixed(1)),
      fats: Number((foodItem.fats * servings).toFixed(1)),
      unit: foodItem.unit
    };

    updateLogForDate(dateStr, {
      loggedFoods: [...currentLog.loggedFoods, newLogItem]
    });
  };

  const removeFoodItem = (dateStr, logItemId) => {
    const currentLog = getLogForDate(dateStr);
    updateLogForDate(dateStr, {
      loggedFoods: currentLog.loggedFoods.filter(f => f.id !== logItemId)
    });
  };

  const addCustomFood = (foodData) => {
    const newFood = {
      id: `food_${Date.now()}`,
      ...foodData,
      calories: Number(foodData.calories),
      protein: Number(foodData.protein),
      carbs: Number(foodData.carbs),
      fats: Number(foodData.fats)
    };
    setFoodDataset(prev => [...prev, newFood]);
  };

  const removeFoodFromDataset = (foodId) => {
    setFoodDataset(prev => prev.filter(f => f.id !== foodId));
  };

  const updateFoodInDataset = (foodId, updatedFoodData) => {
    setFoodDataset(prev => prev.map(f => {
      if (f.id === foodId) {
        return {
          ...f,
          ...updatedFoodData,
          calories: Number(updatedFoodData.calories),
          protein: Number(updatedFoodData.protein),
          carbs: Number(updatedFoodData.carbs),
          fats: Number(updatedFoodData.fats)
        };
      }
      return f;
    }));
  };

  // Exercise logs
  const addExercise = (dateStr, exerciseName) => {
    const currentLog = getLogForDate(dateStr);
    const newExercise = {
      id: `ex_${Date.now()}`,
      name: exerciseName,
      sets: [{ reps: 10, weightKg: 50 }]
    };
    updateLogForDate(dateStr, {
      exercises: [...currentLog.exercises, newExercise]
    });
  };

  const addSetToExercise = (dateStr, exerciseId) => {
    const currentLog = getLogForDate(dateStr);
    const updatedExercises = currentLog.exercises.map(ex => {
      if (ex.id === exerciseId) {
        const lastSet = ex.sets[ex.sets.length - 1] || { reps: 10, weightKg: 50 };
        return {
          ...ex,
          sets: [...ex.sets, { ...lastSet }]
        };
      }
      return ex;
    });
    updateLogForDate(dateStr, { exercises: updatedExercises });
  };

  const updateSet = (dateStr, exerciseId, setIndex, updatedSet) => {
    const currentLog = getLogForDate(dateStr);
    const updatedExercises = currentLog.exercises.map(ex => {
      if (ex.id === exerciseId) {
        const updatedSets = [...ex.sets];
        updatedSets[setIndex] = {
          reps: Number(updatedSet.reps),
          weightKg: Number(updatedSet.weightKg)
        };
        return {
          ...ex,
          sets: updatedSets
        };
      }
      return ex;
    });
    updateLogForDate(dateStr, { exercises: updatedExercises });
  };

  const removeSet = (dateStr, exerciseId, setIndex) => {
    const currentLog = getLogForDate(dateStr);
    const updatedExercises = currentLog.exercises.map(ex => {
      if (ex.id === exerciseId) {
        return {
          ...ex,
          sets: ex.sets.filter((_, idx) => idx !== setIndex)
        };
      }
      return ex;
    }).filter(ex => ex.sets.length > 0); // Keep exercise only if it has sets left

    updateLogForDate(dateStr, { exercises: updatedExercises });
  };

  const removeExercise = (dateStr, exerciseId) => {
    const currentLog = getLogForDate(dateStr);
    updateLogForDate(dateStr, {
      exercises: currentLog.exercises.filter(ex => ex.id !== exerciseId)
    });
  };

  // Analytics helper functions
  const getWorkoutsDurationAnalytics = () => {
    if (!currentUser) return { weekly: 0, monthly: 0, annual: 0, rawWeekly: [] };
    const userLogs = dailyLogs[currentUser.id] || {};
    
    let weekly = 0;
    let monthly = 0;
    let annual = 0;
    
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;
    
    // Generate raw weekly array for display in charts (last 7 days)
    const rawWeekly = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * oneDay);
      const dateStr = d.toISOString().split('T')[0];
      const log = userLogs[dateStr];
      const duration = log && log.attendedGym && log.gymTime ? log.gymTime.durationMinutes : 0;
      
      const weekdayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      rawWeekly.push({ day: weekdayName, duration, dateStr });
    }

    Object.keys(userLogs).forEach(dateStr => {
      const log = userLogs[dateStr];
      if (log.attendedGym && log.gymTime) {
        const logDate = new Date(dateStr);
        const diffTime = Math.abs(now - logDate);
        const diffDays = Math.ceil(diffTime / oneDay);
        
        if (diffDays <= 7) {
          weekly += log.gymTime.durationMinutes;
        }
        if (diffDays <= 30) {
          monthly += log.gymTime.durationMinutes;
        }
        if (diffDays <= 365) {
          annual += log.gymTime.durationMinutes;
        }
      }
    });

    return {
      weekly: Math.round(weekly),
      monthly: Math.round(monthly),
      annual: Math.round(annual),
      rawWeekly
    };
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      users,
      foodDataset,
      dailyLogs,
      login,
      signup,
      logout,
      updateGoals,
      changeTheme,
      getLogForDate,
      logGymAttendance,
      removeGymAttendance,
      logRestDay,
      logFoodItem,
      removeFoodItem,
      addCustomFood,
      removeFoodFromDataset,
      updateFoodInDataset,
      addExercise,
      addSetToExercise,
      updateSet,
      removeSet,
      removeExercise,
      getWorkoutsDurationAnalytics
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
