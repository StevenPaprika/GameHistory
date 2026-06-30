const STORY_DATA = [
  {
    "id": "scene_1",
    "title": "Пробуждение",
    "text": "Ты открываешь глаза. Вокруг темнота. Где-то капает вода. Ты пытаешься вспомнить, что случилось, но в голове лишь пустота.\n\nПеред тобой две двери: левая и правая.\n\nКуда направишься?",
    "choices": [
      { "text": "Открыть левую дверь", "nextScene": "scene_2a", "setFlags": ["went_left"], "conditions": null },
      { "text": "Открыть правую дверь", "nextScene": "scene_2b", "setFlags": ["went_right"], "conditions": null }
    ]
  },
  {
    "id": "scene_2a",
    "title": "Библиотека",
    "text": "Комната заставлена стеллажами. Тысячи книг смотрят на тебя корешками. В центре — дубовый стол, а на нём небольшой золотой ключ.\n\nОн тускло поблёскивает в тусклом свете.",
    "choices": [
      { "text": "Взять ключ", "nextScene": "scene_3", "setFlags": ["has_key"], "conditions": null },
      { "text": "Оставить и пройти дальше", "nextScene": "scene_3", "setFlags": [], "conditions": null }
    ]
  },
  {
    "id": "scene_2b",
    "title": "Кухня",
    "text": "Ты на кухне. Холодильник гудит. В углу стоит старый сейф. На полу валяется измятая записка:\n\n«Код — день, когда всё началось».\n\nТы не помнишь этого дня.",
    "choices": [
      { "text": "Открыть сейф", "nextScene": "scene_safe", "setFlags": [], "conditions": { "requireFlag": "has_key" } },
      { "text": "Вернуться в коридор", "nextScene": "scene_1", "setFlags": [], "conditions": null }
    ]
  },
  {
    "id": "scene_safe",
    "title": "Сейф",
    "text": "Замок щёлкает. Ты открываешь сейф. Внутри — старая фотография и конверт.\n\nНа фотографии — ты, но в другой одежде, в другом месте.\n\nПохоже, ответы где-то там.",
    "choices": [
      { "text": "Взять фотографию", "nextScene": "scene_final", "setFlags": ["has_photo"], "conditions": null }
    ]
  },
  {
    "id": "scene_3",
    "title": "Коридор",
    "text": "Ты идёшь по длинному коридору. Стены покрыты плесенью. Впереди развилка.",
    "choices": [
      { "text": "Направо — к кухне", "nextScene": "scene_2b", "setFlags": [], "conditions": null },
      { "text": "Налево — в тупик", "nextScene": "scene_dead_end", "setFlags": [], "conditions": null }
    ]
  },
  {
    "id": "scene_dead_end",
    "title": "Тупик",
    "text": "Коридор упирается в кирпичную стену. Ни дверей, ни окон. Только сырость и тишина.\n\nПридётся вернуться.",
    "choices": [
      { "text": "Вернуться", "nextScene": "scene_3", "setFlags": [], "conditions": null }
    ]
  },
  {
    "id": "scene_final",
    "title": "Финал",
    "text": "Ты выходишь через чёрный ход. Свежий воздух ударяет в лицо. Ты свободен.\n\nНо вопросы остались. Кто ты? Что это было? И почему в груди так тревожно?\n\nКонец.",
    "choices": [
      { "text": "Начать сначала", "nextScene": "__RESTART__", "setFlags": [], "conditions": null },
      { "text": "В меню", "nextScene": "__MENU__", "setFlags": [], "conditions": null }
    ]
  }
];
