# Neurosynth Studio

Короткі інструкції для запуску бекенду (FastAPI) локально.

Розташування бекенду:
- `backend/`

Швидкий старт (Git Bash на Windows):

1. Перейти в папку бекенду:
```bash
cd backend
```

2. Створити віртуальне середовище і активувати (Git Bash):
```bash
python -m venv .venv
source .venv/Scripts/activate
```

3. Встановити залежності:
```bash
pip install -r requirements.txt
```

4. Запустити сервер:
```bash
uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

5. Документація OpenAPI (Swagger): http://127.0.0.1:8000/docs

Файли, що створюються під час роботи:
- `generated.wav` — згенерований аудіофайл (в `backend/`).

Примітки:
- Для прискорення генерації бажано мати GPU з CUDA; на CPU генерація може бути повільною.
- Додайте `backend/.venv` у `.gitignore`, щоби не комітити віртуальне середовище.
