## 1. Ветки
- `master` — только рабочий код. Прямые пуши запрещены, только PR.
- `feature/<номер-задачи>-<кратко>` — под задачу.
- `fix/<номер-задачи>-<кратко>` — багфиксы.

## 2. Как взять задачу
1. Карточка в GitHub Projects, назначь на себя, переведи в `In Progress`.
2. Ветка от свежего master:
   git checkout master && git pull && git checkout -b feature/12-qr

## 3. Синхронизация
- Нужна чужая недомерженная фича? Подтяни к себе:
  git fetch origin && git merge origin/feature/<name>
- Перед PR — rebase на свежий master:
  git fetch origin && git rebase origin/master

## 4. Коммиты
- Коротко и понятно: `feature: ...`, `fix: ...`, `docs: ...`.
- Один коммит — одно изменение.

## 5. Pull Request
- PR в `master`, в описании `Closes #<issue>`.
- Мерж — только `Squash and Merge`, ветку удаляем.
- Меняешь JSON — сначала правь `API_CONTRACT.md`, в PR метка `contract`.

## 6. Ревью
- Ревьюит напарник. Проверяет: нет противоречий с API контрактом, нет мусора в коде, не видно ошибок.

## 7. Секреты
- `.env` в `.gitignore`, в репо — `.env.example`.
- Ключи и токены — только в env, не в коде.

## 8. Definition of Done
- Код в `master`, CI зелёный, проверено локально.
- Нет `console.log`, `debugger`, `print()` для отладки и закомментированного кода.
- Осознанные `TODO` — только с номером Issue: `// TODO(#12): ...`.