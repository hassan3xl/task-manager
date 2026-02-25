from fastapi import FastAPI
from contextlib import asynccontextmanager



from .models.database import init_db
from .router import router as routes


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Todo App (auth step)", lifespan=lifespan)


app.include_router(routes, prefix="/api")
