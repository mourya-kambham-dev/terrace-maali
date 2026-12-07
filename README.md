# terraceMaali

Beginner-friendly Indian terrace garden planner — soil mix, grow bags, and starter budget calculator.

## Monorepo Structure

```text
terraceMaali/
├── backend/                # FastAPI service (Python 3.13)
│   ├── app/
│   │   ├── main.py         # CORS + GET /api/health
│   │   ├── config.py       # Environment loader (.env)
│   │   ├── models/         # Pydantic schemas
│   │   ├── routers/
│   │   ├── services/
│   │   └── data/
│   ├── tests/
│   ├── .env.example
│   └── requirements.txt
├── frontend/               # React + TypeScript + Vite + Tailwind CSS
│   ├── public/
│   │   └── TerraceMaali.svg
│   ├── src/
│   │   ├── api/            # API client (VITE_API_BASE_URL)
│   │   ├── components/     # Brand logo & botanical line-art SVGs
│   │   ├── context/        # LangContext (default "en")
│   │   ├── data/           # Starter plant catalog
│   │   ├── locales/        # en.json
│   │   ├── pages/          # LoginPage, SetupPage, PlantPicker, PlanResult
│   │   └── types/          # TypeScript domain types
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Quick Start

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Backend

```bash
cd backend
cp .env.example .env
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload
```

