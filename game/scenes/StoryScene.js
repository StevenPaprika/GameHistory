class StoryScene extends Phaser.Scene {
  constructor() {
    super({ key: 'StoryScene' });
    this.typingSpeed = 90;
    this.currentCharIndex = 0;
    this.fullText = '';
    this.state = 'INIT';
    this.typeEvent = null;
    this.choiceTexts = [];
  }

  init(data) {
    this.sceneId = data.sceneId;
    this.history = data.history || [];
  }

  create() {
    const w = this.cameras.main.width;
    const h = this.cameras.main.height;
    this.choiceTexts = [];
    this.state = 'INIT';
    this.cameras.main.fadeIn(500);

    const scene = StoryManager.getScene(this.sceneId);
    if (!scene) { this.scene.start('MainMenuScene'); return; }

    this.createHUD();

    if (scene.title) {
      this.add.text(w / 2, 50, scene.title, {
        fontFamily: 'Special Elite, Courier New, monospace',
        fontSize: '22px',
        color: '#8a7f6c',
      }).setOrigin(0.5);
    }

    this.fullText = scene.text;
    this.textObj = this.add.text(w / 2, h * 0.28, '', {
      fontFamily: 'Special Elite, Courier New, monospace',
      fontSize: '20px',
      color: '#e0d5c1',
      wordWrap: { width: Math.min(w * 0.8, 750) },
      lineSpacing: 6,
    }).setOrigin(0.5, 0).setAlpha(0);

    this.tweens.add({ targets: this.textObj, alpha: 1, duration: 400 });

    this.input.on('pointerdown', () => {
      if (this.state === 'TYPING') this.skipTyping();
    });

    this.currentCharIndex = 0;
    this.startTyping();
  }

  startTyping() {
    this.state = 'TYPING';

    this.typeEvent = this.time.addEvent({
      delay: this.typingSpeed,
      callback: () => {
        this.currentCharIndex++;
        this.textObj.setText(this.fullText.substring(0, this.currentCharIndex));

        if (this.currentCharIndex >= this.fullText.length) {
          this.state = 'WAITING';
          this.time.delayedCall(500, () => this.showChoices());
        }
      },
      repeat: this.fullText.length - 1
    });
  }

  skipTyping() {
    if (this.typeEvent) { this.typeEvent.remove(false); }
    this.textObj.setText(this.fullText);
    this.currentCharIndex = this.fullText.length;
    this.state = 'WAITING';
    this.time.delayedCall(500, () => this.showChoices());
  }

  showChoices() {
    if (this.state !== 'WAITING') return;
    this.state = 'CHOOSING';

    const w = this.cameras.main.width;
    const h = this.cameras.main.height;
    const choices = StoryManager.getChoices(this.sceneId);

    if (choices.length === 0) {
      // TODO: для концовок/гибели — свой экран с особым текстом и кнопкой
      const txt = this.add.text(w / 2, h * 0.6, '[ Дальше некуда — в меню ]', {
        fontFamily: 'Special Elite, Courier New, monospace',
        fontSize: '22px', color: '#c4b998',
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      txt.on('pointerover', () => txt.setColor('#ffffff'));
      txt.on('pointerout', () => txt.setColor('#c4b998'));
      txt.on('pointerdown', () => {
        this.cameras.main.fadeOut(500);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('MainMenuScene'));
      });
      return;
    }

    const centerY = h * 0.58;
    const spacing = 60;
    const totalH = (choices.length - 1) * spacing;
    const startY = centerY - totalH / 2;

    choices.forEach((choice, i) => {
      const isLeft = i % 2 === 0;
      const startX = isLeft ? -300 : w + 300;
      const targetX = w / 2;
      const y = startY + i * spacing;

      const txt = this.add.text(startX, y, `[ ${choice.text} ]`, {
        fontFamily: 'Special Elite, Courier New, monospace',
        fontSize: '22px',
        color: '#c4b998',
      }).setOrigin(0.5);

      this.tweens.add({
        targets: txt, x: targetX, duration: 600, delay: i * 180, ease: 'Back.easeOut'
      });

      txt.setInteractive({ useHandCursor: true });
      txt.on('pointerover', () => { txt.setColor('#ffffff'); txt.setScale(1.05); });
      txt.on('pointerout', () => { txt.setColor('#c4b998'); txt.setScale(1); });
      txt.on('pointerdown', () => this.selectChoice(choice, i));

      this.choiceTexts.push(txt);
    });
  }

  selectChoice(choice) {
    if (this.state !== 'CHOOSING') return;
    this.state = 'TRANSITION';

    if (choice.setFlags) choice.setFlags.forEach(f => FlagManager.set(f));

    this.history.push({ sceneId: this.sceneId, choiceText: choice.text, timestamp: Date.now() });

    SaveManager.save(choice.nextScene, FlagManager.getAll(), this.history);

    const next = choice.nextScene;
    if (next === '__RESTART__') {
      FlagManager.reset();
      SaveManager.clear();
      this.cameras.main.fadeOut(500);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('StoryScene', { sceneId: StoryManager.getFirstSceneId(), history: [] });
      });
      return;
    }

    if (next === '__MENU__') {
      this.cameras.main.fadeOut(500);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('MainMenuScene');
      });
      return;
    }

    this.cameras.main.fadeOut(500);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('StoryScene', { sceneId: next, history: this.history });
    });
  }

  createHUD() {
    const w = this.cameras.main.width;

    const menuBtn = this.add.text(20, 15, '≡ Меню', {
      fontFamily: 'Special Elite, Courier New, monospace',
      fontSize: '16px', color: '#666666',
    }).setInteractive({ useHandCursor: true });
    menuBtn.on('pointerover', () => menuBtn.setColor('#ffffff'));
    menuBtn.on('pointerout', () => menuBtn.setColor('#666666'));
    menuBtn.on('pointerdown', () => {
      this.state = 'TRANSITION';
      this.cameras.main.fadeOut(400);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('MainMenuScene'));
    });

    const pathBtn = this.add.text(w - 20, 15, '🗘 Путь', {
      fontFamily: 'Special Elite, Courier New, monospace',
      fontSize: '16px', color: '#666666',
    }).setOrigin(1, 0).setInteractive({ useHandCursor: true });
    pathBtn.on('pointerover', () => pathBtn.setColor('#ffffff'));
    pathBtn.on('pointerout', () => pathBtn.setColor('#666666'));
    pathBtn.on('pointerdown', () => {
      this.state = 'TRANSITION';
      this.scene.start('PathTreeScene', {
        fromMenu: false,
        returnScene: 'StoryScene',
        returnData: { sceneId: this.sceneId, history: this.history }
      });
    });
  }
}
