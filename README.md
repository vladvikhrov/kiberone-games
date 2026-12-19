# K1 Игры

<img src="app/build/icon.png" width="64" alt="Знак K1 Игры"> <img src="app/build/tutor/icon.png" width="64" alt="Знак KIBERone Сервер">

Учебные игры кибершколы KIBERone на 30–45 минут урока. Тьютор публикует игры на своём ноутбуке, ноутбуки учеников берут их по Wi-Fi класса и запускают в песочнице: без интернета, без доступа к файлам и устройствам. Дети ставят играм звёзды, тьютор видит, что нравится. Авторы: Влад и Кирилл, тьюторы KIBERone.

```mermaid
flowchart LR
  A["Автор: файл .kibgames<br/>с подписью"] --> T["Ноутбук тьютора<br/>«KIBERone Сервер»"]
  F["Флешка:<br/>school.kibschool"] -.->|метка школы| C
  T <-->|"Wi-Fi класса, порт 47800"| C["Ноутбуки учеников<br/>«Игры KIBERone»"]
  C --> G["Игра в песочнице<br/>без сети"]
```

## Скачать учебные игры

**[Скачать «Новогодний ПК · Мастерская» 3.0.0](https://github.com/vladvikhrov/kiberone-games/raw/refs/heads/main/kibgames/novogodniy-pk-3.0.0.kibgames)** · 1–2 класс · 45 минут. Дети собирают компьютеры и ноутбуки на заказ, подбирают детали и печатают слова. [Как играть и сохранить прогресс](games/README.md#новогодний-пк--мастерская).

[Выбрать отдельный файл .kibgames](kibgames/) или [скачать сборник от 21 ноября 2026 года](https://github.com/vladvikhrov/kiberone-games/releases/download/igry-2026-11-21/kiberone-igry.zip). Для «Мастерской» скачайте отдельный файл по ссылке выше. Опубликуйте нужные файлы через «KIBERone Сервер».

## Установка в трёх шагах

1. На ноутбук тьютора — `KIBERone-Server-Setup-1.2.0.exe`, создать школу, записать код восстановления.
2. «Школа» → «Сохранить school.kibschool» на флешку рядом с `KIBERone-Games-Setup-1.2.0.exe`.
3. На каждый ноутбук ученика под администратором — `KIBERone-Games-Setup-1.2.0.exe` с этой флешки.

Подробно, с первым занятием и сбоями сети: [`docs/ustanovka.md`](docs/ustanovka.md).

| Документ | Для кого |
| --- | --- |
| [`docs/ustanovka.md`](docs/ustanovka.md) | Тьютор: установка, первое занятие, что делать, если сломалось |
| [`docs/kak-sdelat-igru.md`](docs/kak-sdelat-igru.md) | Автор игры: `kibgame.json`, обложка, режимы, `kibpack` |
| [`docs/bezopasnost.md`](docs/bezopasnost.md) | Что обещаем и что нет, какие данные где лежат |
| [`docs/kak-ustroeno.md`](docs/kak-ustroeno.md) | Разработчик: компоненты, сеть, API, установщики |
| [`docs/plan.md`](docs/plan.md) | Этапы, статус, что дальше |
| [`app/`](app/README.md) | Код, тесты, сборка |
| [`games/`](games/README.md) | Наши игры: Киберпочта, Взломай сейф |
| [`docs/stil-k1.md`](docs/stil-k1.md), [`docs/adr/`](docs/adr/) | Стиль интерфейса и решения по архитектуре |
