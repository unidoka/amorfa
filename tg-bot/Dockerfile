FROM python:3.12-slim
WORKDIR /app

# Dev installs watchfiles so the bind-mounted source can hot reload.
ARG INSTALL_DEV=false

COPY requirements*.txt ./
RUN pip install --no-cache-dir -r requirements.txt && \
    if [ "$INSTALL_DEV" = "true" ]; then pip install --no-cache-dir -r requirements-dev.txt; fi

COPY . .

CMD ["python", "app/bot.py"]
