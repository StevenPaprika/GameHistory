class BootScene extends Phaser.Scene {
  constructor() { super({ key: 'BootScene' }); }

  create() {
    StoryManager.init(STORY_DATA);
    this.scene.start('MainMenuScene');
  }
}
