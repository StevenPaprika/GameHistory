class PathTreeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PathTreeScene' });
    this.dragging = false;
    this.dragStart = { x: 0, y: 0 };
    this.camStart = { x: 0, y: 0 };
    this.backClicked = false;
    this.uiCam = null;
    this.legend = null;
    this.backBtn = null;
  }

  init(data) {
    this.fromMenu = data.fromMenu || false;
    this.returnScene = data.returnScene || null;
    this.returnData = data.returnData || null;
  }

  create() {
    const w = this.cameras.main.width;
    const h = this.cameras.main.height;
    const mainCam = this.cameras.main;
    mainCam.fadeIn(400);

    this.uiCam = this.cameras.add(0, 0, w, h);
    this.uiCam.setScroll(0, 0);

    const save = SaveManager.load();
    const history = save ? save.history || [] : [];
    const visitedIds = new Set(history.map(e => e.sceneId));
    const currentId = save ? save.sceneId : null;

    const allScenes = StoryManager.getAllScenes();
    if (allScenes.length === 0) {
      this.add.text(w / 2, h / 2, 'Нет данных', {
        fontFamily: 'Special Elite', fontSize: '24px', color: '#fff'
      }).setOrigin(0.5);
      return;
    }

    const rootId = allScenes[0].id;
    const layout = this.buildLayout(rootId, allScenes);
    if (!layout || Object.keys(layout.positions).length === 0) return;

    const { positions, connections } = layout;

    const gfx = this.add.graphics();
    connections.forEach(c => {
      const from = positions[c.from];
      const to = positions[c.to];
      if (!from || !to) return;

      const cond = c.conditions;
      let met = true;
      if (cond) {
        if (cond.requireFlag) met = FlagManager.has(cond.requireFlag);
        if (cond.requireNoFlag) met = !FlagManager.has(cond.requireNoFlag);
      }

      let color = 0x444455;
      if (cond && !met) color = 0x553333;
      gfx.lineStyle(2, color, 0.4);
      gfx.lineBetween(from.x, from.y, to.x, to.y);
    });
    this.uiCam.ignore(gfx);

    Object.keys(positions).forEach(id => {
      const pos = positions[id];
      const scene = StoryManager.getScene(id);
      if (!scene) return;

      let fill = 0x222233;
      let stroke = 0x444466;
      if (visitedIds.has(id)) { fill = 0x1a3a1a; stroke = 0x44aa44; }
      if (id === currentId) { fill = 0x1a2a4a; stroke = 0x4488ff; }

      const nw = 180, nh = 44;
      const rect = this.add.rectangle(pos.x, pos.y, nw, nh, fill, 0.9).setStrokeStyle(2, stroke);
      const label = this.add.text(pos.x, pos.y, scene.title || id, {
        fontFamily: 'Special Elite', fontSize: '13px', color: '#cccccc',
        align: 'center', wordWrap: { width: nw - 10 }
      }).setOrigin(0.5);

      this.uiCam.ignore(rect);
      this.uiCam.ignore(label);
    });

    this.legend = this.add.text(w - 15, 15,
      '■ Пройдено\n■ Текущая\n■ Не открыта', {
      fontFamily: 'monospace', fontSize: '11px', color: '#777777', lineSpacing: 3,
    }).setOrigin(1, 0);
    mainCam.ignore(this.legend);

    this.backBtn = this.add.text(w / 2, h - 30, '← Назад', {
      fontFamily: 'Special Elite', fontSize: '18px', color: '#8a7f6c',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    mainCam.ignore(this.backBtn);
    this.backBtn.on('pointerover', () => this.backBtn.setColor('#ffffff'));
    this.backBtn.on('pointerout', () => this.backBtn.setColor('#8a7f6c'));
    this.backBtn.on('pointerdown', () => { this.backClicked = true; this.goBack(); });

    this.input.on('pointerdown', (p) => {
      if (this.backClicked) { this.backClicked = false; return; }
      this.dragging = true;
      this.dragStart = { x: p.x, y: p.y };
      this.camStart = { x: mainCam.scrollX, y: mainCam.scrollY };
    });
    this.input.on('pointermove', (p) => {
      if (!this.dragging) return;
      mainCam.scrollX = this.camStart.x - (p.x - this.dragStart.x);
      mainCam.scrollY = this.camStart.y - (p.y - this.dragStart.y);
    });
    this.input.on('pointerup', () => { this.dragging = false; });

    this.input.on('wheel', (p, g, dx, dy) => {
      mainCam.setZoom(Phaser.Math.Clamp(mainCam.zoom - dy * 0.001, 0.3, 2));
    });

    if (currentId && positions[currentId]) {
      mainCam.centerOn(positions[currentId].x, positions[currentId].y);
    } else {
      mainCam.centerOn(0, 0);
    }

    this.scale.on('resize', (gameSize) => {
      const nw = gameSize.width;
      const nh = gameSize.height;
      this.uiCam.setSize(nw, nh);
      this.legend.setPosition(nw - 15, 15);
      this.backBtn.setPosition(nw / 2, nh - 30);
    });
  }

  buildLayout(rootId, scenes) {
    const sceneMap = {};
    scenes.forEach(s => sceneMap[s.id] = s);

    const depths = {};
    const connections = [];

    const dfs = (id, depth, visited) => {
      if (id in depths && depths[id] <= depth) return;
      if (visited.has(id)) return;
      depths[id] = depth;
      visited.add(id);

      const s = sceneMap[id];
      if (s && s.choices) {
        s.choices.forEach(c => {
          if (!c.nextScene.startsWith('__') && sceneMap[c.nextScene]) {
            connections.push({ from: id, to: c.nextScene, text: c.text, conditions: c.conditions });
            dfs(c.nextScene, depth + 1, new Set(visited));
          }
        });
      }
    };

    dfs(rootId, 0, new Set());

    const byDepth = {};
    const ids = Object.keys(depths);
    ids.forEach(id => {
      const d = depths[id];
      if (!byDepth[d]) byDepth[d] = [];
      byDepth[d].push(id);
    });

    const H = 220, V = 130;
    const positions = {};
    Object.keys(byDepth).sort((a, b) => +a - +b).forEach(d => {
      const nodes = byDepth[d];
      const tw = (nodes.length - 1) * H;
      nodes.forEach((id, i) => {
        positions[id] = { x: i * H - tw / 2, y: +d * V };
      });
    });

    return { positions, connections };
  }

  goBack() {
    this.cameras.main.fadeOut(300);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      if (this.returnScene && !this.fromMenu) {
        this.scene.start(this.returnScene, this.returnData);
      } else {
        this.scene.start('MainMenuScene');
      }
    });
  }
}
