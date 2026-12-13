// progress.js — общий модуль сохранения прогресса
// Используется во всех уроках и на главной странице
window.Progress = {
  KEY: 'arabic_medinsky_v1',

  _load() {
    try { return JSON.parse(localStorage.getItem(this.KEY) || '{}'); }
    catch(e) { return {}; }
  },

  _save(data) {
    try { localStorage.setItem(this.KEY, JSON.stringify(data)); }
    catch(e) { console.warn('Progress save failed:', e); }
  },

  // Отметить подурок пройденным
  markSubLessonComplete(lessonId, subId, stats) {
    const d = this._load();
    if (!d.lessons) d.lessons = {};
    if (!d.lessons[lessonId]) d.lessons[lessonId] = { subLessons: {} };
    if (!d.lessons[lessonId].subLessons) d.lessons[lessonId].subLessons = {};
    const existing = d.lessons[lessonId].subLessons[subId];
    const newCorrect = stats.correct || 0;
    // Сохраняем лучший результат
    if (!existing || newCorrect > (existing.correct || 0)) {
      d.lessons[lessonId].subLessons[subId] = {
        completed: true,
        correct: newCorrect,
        total: stats.total || 0,
        date: new Date().toISOString()
      };
    }
    this._save(d);
  },

  // Проверка: пройден ли подурок
  isSubLessonComplete(lessonId, subId) {
    const d = this._load();
    const s = d.lessons && d.lessons[lessonId] && 
              d.lessons[lessonId].subLessons && 
              d.lessons[lessonId].subLessons[subId];
    return !!(s && s.completed);
  },

  // Прогресс по уроку
  getLessonProgress(lessonId, totalSubLessons) {
    const d = this._load();
    const subs = (d.lessons && d.lessons[lessonId] && d.lessons[lessonId].subLessons) || {};
    const completed = Object.values(subs).filter(s => s.completed).length;
    return { completed, total: totalSubLessons, subLessons: subs };
  },

  // Прогресс по всему курсу (для главной)
  getCourseProgress() {
    const d = this._load();
    const lessons = d.lessons || {};
    let totalSubs = 0, completedSubs = 0;
    Object.values(lessons).forEach(l => {
      const subs = l.subLessons || {};
      totalSubs += Object.keys(subs).length;
      completedSubs += Object.values(subs).filter(s => s.completed).length;
    });
    return { completedSubs, totalSubs };
  },

  // Результаты экзамена
  saveExamResult(score, total) {
    const d = this._load();
    if (!d.exams) d.exams = [];
    d.exams.push({ score, total, date: new Date().toISOString() });
    this._save(d);
  },

  getBestExamResult() {
    const d = this._load();
    if (!d.exams || !d.exams.length) return null;
    return d.exams.reduce((best, e) =>
      (e.score / e.total > best.score / best.total) ? e : best
    );
  },

  // Сброс всего прогресса
  reset() {
    if (confirm('Удалить весь прогресс курса? Это действие необратимо.')) {
      localStorage.removeItem(this.KEY);
      location.reload();
    }
  }
};
