from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status

from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy import select

from app.services.auth_services import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    get_password_hash,
    create_access_token,
    authenticate_user,
    get_current_user,
)

from ..schemas import user_schema
from ..models import users
from ..models.database import get_session
from sqlalchemy.orm import Session

router = APIRouter()

@router.post("/register", response_model=user_schema.UserRead, status_code=status.HTTP_201_CREATED)
def register(user_in: user_schema.UserCreate, session: Session = Depends(get_session)):
    statement = select(users.User).where(users.User.username == user_in.username)
    existing = session.scalars(statement).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already registered")

    # validation for password length and username is handled by the Pydantic
    # `UserCreate` schema validators, so we don't duplicate checks here.

    user = users.User(username=user_in.username, hashed_password=get_password_hash(user_in.password))
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


@router.post("/login", response_model=user_schema.Token)
def login(user_in: user_schema.UserCreate, session: Session = Depends(get_session)):
    user = authenticate_user(session, user_in.username, user_in.password)
    if not user:
        raise HTTPException(status_code=401, detail="Incorrect username or password", headers={"WWW-Authenticate": "Bearer"})

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me", response_model=user_schema.UserRead)
def read_current_user(current_user=Depends(get_current_user)):
    return current_user