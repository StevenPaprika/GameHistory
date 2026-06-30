class StoryManager {
  static scenes = [];

  static init(data) { this.scenes = data; }
  static getScene(id) { return this.scenes.find(s => s.id === id) || null; }
  static getFirstSceneId() { return this.scenes.length > 0 ? this.scenes[0].id : null; }
  static getAllScenes() { return this.scenes; }

  static getChoices(sceneId) {
    const scene = this.getScene(sceneId);
    if (!scene || !scene.choices) return [];
    return scene.choices.filter(c => {
      if (!c.conditions) return true;
      if (c.conditions.requireFlag) return FlagManager.has(c.conditions.requireFlag);
      if (c.conditions.requireNoFlag) return !FlagManager.has(c.conditions.requireNoFlag);
      return true;
    });
  }
}
