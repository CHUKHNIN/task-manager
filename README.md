# 📋 Менеджер задач (Task Manager)

Веб-приложение для управления задачами команды. Учебный проект.

## Функционал
- Регистрация и авторизация пользователей (JWT токены)
- Создание, редактирование и удаление задач
- Назначение задач другим пользователям
- Отслеживание статуса: К выполнению → В процессе → Готово
- Фильтрация задач по статусу
- Роли пользователей: admin и user

## Технологии
- Backend: Python 3.11 + Flask
- Frontend: React 18 + Material-UI
- База данных: PostgreSQL 15
- Авторизация: JWT (JSON Web Token)
- Контейнеризация: Docker + Docker Compose
- Тестирование: Pytest

### Требования
- Docker Desktop

### Запуск
```bash
git clone https://github.com/CHUKHNIN/task-manager.git
cd task-manager
docker-compose up --build
```
Открыть в браузере: **http://localhost:3000**

### Остановка
```bash
Ctrl+C
docker-compose down
```
## Endpoints:
### Авторизация
| Метод | URL | Описание |
|-------|-----|----------|
| POST | /api/auth/register | Регистрация |
| POST | /api/auth/login | Вход |
| GET | /api/auth/me | Текущий пользователь |
### Задачи (требуется JWT токен)
| Метод | URL | Описание |
|-------|-----|----------|
| GET | /api/tasks | Список задач (?status=фильтр) |
| POST | /api/tasks | Создать задачу |
| PUT | /api/tasks/:id | Обновить задачу |
| DELETE | /api/tasks/:id | Удалить задачу |
### Пользователи
| Метод | URL | Описание |
|-------|-----|----------|
| GET | /api/users | Список пользователей |

## База данных:
### Таблица users
| Поле | Тип |
|------|-----|
| id | INTEGER |
| username | VARCHAR(80) |
| email | VARCHAR(120) |
| password_hash | VARCHAR(256) |
| role | VARCHAR(20) |
### Таблица tasks
| Поле | Тип |
|------|-----|
| id | INTEGER |
| title | VARCHAR(200) |
| description | TEXT |
| status | VARCHAR(20) |
| priority | VARCHAR(20) |
| created_by | INTEGER (FK) |
| assigned_to | INTEGER (FK) |

## Тестирование
```bash
cd backend
pip install -r requirements.txt
pytest tests/ -v
```

## Структура проекта
task-manager/
├── backend/           # Flask API
│   ├── app/
│   │   ├── routes/    # auth.py, tasks.py, users.py
│   │   └── models.py  # User, Task
│   └── tests/         # test_api.py
├── frontend/          # React приложение
│   └── src/
│       ├── components/ # Navbar, PrivateRoute
│       ├── context/    # AuthContext
│       └── pages/      # Login, Register, Tasks
└── docker-compose.yml

Чухнин Артём, студент группы ДИС-301