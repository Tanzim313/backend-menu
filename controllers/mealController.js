import { Meal, MealHistory } from '../models/Meal.js';
import { getEffectiveDate, getTodayBD, getTomorrowBD } from '../utils/dateUtils.js';

// Helper: save history snapshot
const saveHistory = async (action, mealData, userId, changeNote = '') => {
  await MealHistory.create({
    mealDate: mealData.date,
    action,
    changedBy: userId,
    changedAt: new Date(),
    snapshot: mealData,
    changeNote,
  });
};

// ─────────────────────────────────────────────
// PUBLIC / USER ROUTES
// ─────────────────────────────────────────────

// @desc    Get today's (or effective date's) meal for users
// @route   GET /api/meals/today
// @access  Public
export const getTodayMeal = async (req, res) => {
  const effectiveDate = getEffectiveDate();
  const meal = await Meal.findOne({ date: effectiveDate })
    .populate('createdBy', 'name')
    .populate('lastUpdatedBy', 'name');

  res.json({
    success: true,
    effectiveDate,
    isNextDay: effectiveDate !== getTodayBD(),
    data: meal || null,
  });
};

// @desc    Get meals list (paginated) for user history view
// @route   GET /api/meals?page=1&limit=10
// @access  Public
export const getMeals = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const total = await Meal.countDocuments();
  const meals = await Meal.find()
    .sort({ date: -1 })
    .skip(skip)
    .limit(limit)
    .populate('createdBy', 'name')
    .populate('lastUpdatedBy', 'name');

  res.json({
    success: true,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    data: meals,
  });
};

// @desc    Get meal by date
// @route   GET /api/meals/date/:date
// @access  Public
export const getMealByDate = async (req, res) => {
  const meal = await Meal.findOne({ date: req.params.date })
    .populate('createdBy', 'name')
    .populate('lastUpdatedBy', 'name');

  if (!meal) {
    return res.status(404).json({ success: false, message: 'No meal found for this date' });
  }

  res.json({ success: true, data: meal });
};

// @desc    Get meal by id
// @route   GET /api/meals/:id
// @access  Private/Admin
export const getMealById = async (req, res) => {
  const meal = await Meal.findById(req.params.id)
    .populate('createdBy', 'name')
    .populate('lastUpdatedBy', 'name');

  if (!meal) {
    return res.status(404).json({ success: false, message: 'Meal not found' });
  }

  res.json({ success: true, data: meal });
};

// ─────────────────────────────────────────────
// ADMIN ROUTES
// ─────────────────────────────────────────────

// @desc    Create meal for a date
// @route   POST /api/meals
// @access  Private/Admin
export const createMeal = async (req, res) => {
  const { date, breakfast, lunch, dinner, note } = req.body;

  if (!date) {
    return res.status(400).json({ success: false, message: 'Date is required' });
  }

  const existing = await Meal.findOne({ date });
  if (existing) {
    return res.status(400).json({
      success: false,
      message: `Meal for ${date} already exists. Use update instead.`,
    });
  }

  const meal = await Meal.create({
    date,
    breakfast: breakfast || { name: 'Breakfast', items: [], isAvailable: true },
    lunch: lunch || { name: 'Lunch', items: [], isAvailable: true },
    dinner: dinner || { name: 'Dinner', items: [], isAvailable: true },
    note: note || '',
    createdBy: req.user._id,
    lastUpdatedBy: req.user._id,
    isPublished: true,
    publishedAt: new Date(),
  });

  await saveHistory('created', meal.toObject(), req.user._id, 'Initial creation');

  res.status(201).json({ success: true, message: 'Meal created successfully', data: meal });
};

// @desc    Update meal for a date
// @route   PUT /api/meals/:id
// @access  Private/Admin
export const updateMeal = async (req, res) => {
  const meal = await Meal.findById(req.params.id);

  if (!meal) {
    return res.status(404).json({ success: false, message: 'Meal not found' });
  }

  const { breakfast, lunch, dinner, note, changeNote } = req.body;

  // Save history before update
  await saveHistory('updated', meal.toObject(), req.user._id, changeNote || 'Admin update');

  if (breakfast !== undefined) meal.breakfast = breakfast;
  if (lunch !== undefined) meal.lunch = lunch;
  if (dinner !== undefined) meal.dinner = dinner;
  if (note !== undefined) meal.note = note;
  meal.lastUpdatedBy = req.user._id;

  await meal.save();

  res.json({ success: true, message: 'Meal updated successfully', data: meal });
};

// @desc    Delete meal
// @route   DELETE /api/meals/:id
// @access  Private/Admin
export const deleteMeal = async (req, res) => {
  const meal = await Meal.findById(req.params.id);

  if (!meal) {
    return res.status(404).json({ success: false, message: 'Meal not found' });
  }

  await saveHistory('deleted', meal.toObject(), req.user._id, 'Meal deleted by admin');
  await meal.deleteOne();

  res.json({ success: true, message: 'Meal deleted successfully' });
};

// @desc    Get meal history (admin)
// @route   GET /api/meals/history
// @access  Private/Admin
export const getMealHistory = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const { date } = req.query;

  const filter = date ? { mealDate: date } : {};

  const total = await MealHistory.countDocuments(filter);
  const history = await MealHistory.find(filter)
    .sort({ changedAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('changedBy', 'name email');

  res.json({
    success: true,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    data: history,
  });
};

// @desc    Get dashboard stats (admin)
// @route   GET /api/meals/stats
// @access  Private/Admin
export const getDashboardStats = async (req, res) => {
  const today = getTodayBD();
  const tomorrow = getTomorrowBD();

  const totalMeals = await Meal.countDocuments();
  const totalHistory = await MealHistory.countDocuments();
  const todayMeal = await Meal.findOne({ date: today });
  const tomorrowMeal = await Meal.findOne({ date: tomorrow });

  // Recent activity (last 5 history entries)
  const recentActivity = await MealHistory.find()
    .sort({ changedAt: -1 })
    .limit(5)
    .populate('changedBy', 'name');

  res.json({
    success: true,
    data: {
      totalMeals,
      totalHistory,
      todayMeal: todayMeal ? true : false,
      tomorrowMeal: tomorrowMeal ? true : false,
      recentActivity,
    },
  });
};
