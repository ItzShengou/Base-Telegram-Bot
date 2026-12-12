# Base Telegram Bot

Базовый шаблон Telegram-бота на [Telegraf](https://telegraf.js.org/), из которого можно быстро собрать своего бота: команды, кнопки, текстовые обработчики, база данных, админы и локализация уже готовы.

Автор: [Kyoto](https://github.com/ItzShengou)

## Возможности

- автоматическая загрузка команд, actions и текстовых обработчиков по файлам;
- три базы данных на выбор: SQLite, MySQL, MongoDB;
- автоматическое сохранение пользователей в базу;
- админ-команды и проверка прав через `admin: true`;
- локализация сообщений: английский и русский из коробки;
- динамические actions и текстовые обработчики с параметрами.

## Требования

- Node.js 22.5 или новее (для встроенного SQLite);
- npm;
- токен бота от [@BotFather](https://t.me/BotFather).

## Установка

```bash
git clone https://github.com/ItzShengou/Base-Telegram-Bot.git
cd Base-Telegram-Bot
npm install
```

Открой `config.json`, укажи токен и запусти бота:

```json
{
    "Telegram": {
        "Token": "123456:ABC-DEF"
    },
    "Settings": {
        "provider": "sql",
        "language": "en"
    }
}
```

```bash
npm start
```

По умолчанию используется SQLite, поэтому отдельный сервер базы данных не нужен. Файл базы создаётся автоматически в `data/bot.sqlite`.

## Структура проекта

```
.
├── index.js
├── config.json
├── message.json
└── src
    ├── bot.js
    ├── messages.js
    ├── commands
    │   ├── start.js
    │   ├── addadmin.js
    │   └── removeadmin.js
    ├── actions
    │   └── open_menu.js
    ├── texts
    │   └── help.js
    ├── middlewares
    │   └── user.js
    ├── handlers
    │   └── loader.js
    ├── services
    │   ├── admins.js
    │   └── users.js
    └── database
        ├── index.js
        └── providers
            ├── sql.js
            ├── mysql.js
            └── mongodb.js
```

## Как это работает

При запуске `src/handlers/loader.js` читает папки `commands`, `actions`, `texts` и `middlewares`. Каждый файл автоматически подключается к боту:

- имя файла в `commands` становится названием команды (`start.js` → `/start`);
- имя файла в `actions` становится callback-данными (`open_menu.js` → `open_menu`);
- файл в `texts` содержит свой триггер;
- файлы из `middlewares` подключаются до всех обработчиков.

Новый файл достаточно просто создать в нужной папке и перезапустить бота.

## Команды

Создай файл `src/commands/ping.js`:

```js
module.exports = {
  handler: (ctx) => ctx.reply('pong')
};
```

После перезапуска появится команда `/ping`.

Для админской команды добавь `admin: true`:

```js
const { t } = require('../messages');

module.exports = {
  admin: true,
  handler: (ctx) => ctx.reply(t('adminPanel'))
};
```

Если `admin` не указан, команда доступна всем.

## Actions

Обычный action:

```js
module.exports = {
  handler: (ctx) => ctx.answerCbQuery('Готово')
};
```

Файл `src/actions/open_menu.js` обрабатывает callback-данные `open_menu`.

Динамический action с параметром:

```js
module.exports = {
  dynamic: true,
  handler: (ctx) => {
    const id = ctx.match[1];
    return ctx.answerCbQuery(`ID: ${id}`);
  }
};
```

С `dynamic: true` имя файла работает как префикс. Файл `giveaway.js` обработает `giveaway:123`, а `123` попадёт в `ctx.match[1]`.

## Текстовые обработчики

```js
const { t } = require('../messages');

module.exports = {
  text: t('helpTrigger'),
  handler: (ctx) => ctx.reply(t('help'))
};
```

Динамический текст:

```js
module.exports = {
  dynamic: true,
  text: 'заказ (\\d+)',
  handler: (ctx) => ctx.reply(`Заказ ${ctx.match[1]}`)
};
```

## Пользователи

Middleware `src/middlewares/user.js` сохраняет пользователя в базу при любом обновлении: команда, кнопка или обычное сообщение.

Пользователь хранится под ключом `user:<id>`:

```json
{
  "id": "123456789",
  "first_name": "Иван",
  "last_name": "",
  "username": "ivan",
  "language_code": "ru",
  "is_premium": false,
  "created_at": "2026-01-01T00:00:00.000Z",
  "updated_at": "2026-01-01T00:00:00.000Z"
}
```

Получить пользователя в коде:

```js
const users = require('../services/users');

const user = await users.get(ctx.from.id);
```

## Админы

Админы хранятся в базе в ключе `admins`.

Первый админ добавляется командой `/addadmin` без аргументов — админом становится отправитель команды. Сделай это сразу после запуска, пока бот не опубликован.

Дальше админами управляют командами:

- `/addadmin <id>` — добавить админа;
- `/removeadmin <id>` — убрать админа.

Эти команды доступны только администраторам.

## База данных

Провайдер выбирается в `config.json`:

```json
"Settings": {
  "provider": "sql"
}
```

Доступные значения:

- `sql` — SQLite, встроенный `node:sqlite`, файл `data/bot.sqlite`;
- `mysql` — MySQL, настройки в `Database.mysql`;
- `mongodb` — MongoDB, настройки в `Database.mongodb`.

Пример подключения MySQL:

```json
"Database": {
  "mysql": {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "password": "password",
    "database": "telegram_bot"
  }
}
```

Пример подключения MongoDB:

```json
"Database": {
  "mongodb": {
    "url": "mongodb://127.0.0.1:27017",
    "database": "telegram_bot"
  }
}
```

Использование базы в любом файле:

```js
const db = require('../database');

await db.set('key', { any: 'value' });
const value = await db.get('key');
await db.delete('key');
```

## Локализация

Все тексты лежат в `message.json`. Английский блок — `en`, русский — `ru`. Язык задаётся в `config.json`:

```json
"Settings": {
  "language": "ru"
}
```

В коде текст берётся через `t`:

```js
const { t } = require('../messages');

ctx.reply(t('start', { name: ctx.from.first_name }));
```

`{name}` и другие параметры заменяются значениями из второго аргумента. Чтобы добавить новый язык, добавь в `message.json` ещё один блок с теми же ключами.

Если ключа нет в выбранном языке, используется английский вариант.

