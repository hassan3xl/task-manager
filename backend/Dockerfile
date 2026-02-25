# syntax=docker/dockerfile:1
FROM python:3.12-alpine

WORKDIR /app

# Install only the runtime libs needed by psycopg2-binary
RUN apk add --no-cache postgresql-libs

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV PYTHONUNBUFFERED=1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]