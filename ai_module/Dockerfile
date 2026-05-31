FROM python:3.11-slim AS base
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV SERVE_HOST=0.0.0.0
ENV SERVE_PORT=8000
EXPOSE 8000

CMD ["python", "-m", "serving.api"]
