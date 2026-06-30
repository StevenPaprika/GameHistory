class MainMenuScene extends Phaser.Scene {
  constructor() { super({ key: 'MainMenuScene' }); }

  create() {
    const w = this.cameras.main.width;
    const h = this.cameras.main.height;
    this.cameras.main.fadeIn(500);

    const title = this.add.text(w / 2, h * 0.18, 'ТЕКСТОВАЯ ИГРА', {
      fontFamily: 'Special Elite, Courier New, monospace',
      fontSize: '52px',
      color: '#e0d5c1',
      letterSpacing: 8,
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({ targets: title, alpha: 1, duration: 800, ease: 'Power2' });

    const sub = this.add.text(w / 2, h * 0.26, '— тестовая версия —', {
      fontFamily: 'Special Elite, Courier New, monospace',
      fontSize: '18px',
      color: '#8a7f6c',
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({ targets: sub, alpha: 1, duration: 600, delay: 400 });

    const hasSave = SaveManager.hasSave();

    const buttons = [
      { label: '> Новая игра', action: 'newGame' },
      { label: '> Продолжить', action: 'continue', enabled: hasSave },
      { label: '> Выход', action: 'exit' },
    ];

    const startY = h * 0.45;
    const spacing = 55;

    buttons.forEach((btn, i) => {
      const y = startY + i * spacing;
      const color = btn.enabled === false ? '#555555' : '#c4b998';

      const text = this.add.text(w / 2, y, btn.label, {
        fontFamily: 'Special Elite, Courier New, monospace',
        fontSize: '24px',
        color: color,
      }).setOrigin(0.5).setAlpha(0);

      this.tweens.add({
        targets: text, alpha: 1, duration: 500, delay: 600 + i * 200, ease: 'Power2'
      });

      if (btn.enabled !== false) {
        text.setInteractive({ useHandCursor: true });
        text.on('pointerover', () => text.setColor('#ffffff'));
        text.on('pointerout', () => text.setColor('#c4b998'));
        text.on('pointerdown', () => this.handleAction(btn.action));
      }
    });
  }

  handleAction(action) {
    if (action === 'exit') {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => window.close());
      return;
    }

    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      switch (action) {
        case 'newGame':
          FlagManager.reset();
          SaveManager.clear();
          this.scene.start('StoryScene', { sceneId: StoryManager.getFirstSceneId(), history: [] });
          break;
        case 'continue': {
          const save = SaveManager.load();
          if (save) {
            FlagManager.load(save.flags);
            this.scene.start('StoryScene', { sceneId: save.sceneId, history: save.history || [] });
          }
          break;
        }

      }
    });
  }
}
