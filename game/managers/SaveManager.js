class SaveManager {
  static STORAGE_KEY = 'detective_game_save';

  static save(sceneId, flags, history) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify({ sceneId, flags, history }));
    } catch (e) {
      console.warn('Save failed:', e);
    }
  }

  static load() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  static hasSave() {
    return localStorage.getItem(this.STORAGE_KEY) !== null;
  }

  static clear() {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
