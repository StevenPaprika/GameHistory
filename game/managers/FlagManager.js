class FlagManager {
  static flags = {};

  static init(flags = {}) { this.flags = { ...flags }; }
  static set(key) { this.flags[key] = true; }
  static has(key) { return this.flags[key] === true; }
  static remove(key) { delete this.flags[key]; }
  static getAll() { return { ...this.flags }; }
  static reset() { this.flags = {}; }
  static load(flags) { this.flags = { ...flags }; }
}
