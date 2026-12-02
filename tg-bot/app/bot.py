import os
import sys
import asyncio
import logging
from collections.abc import Awaitable, Callable
from typing import Any

from aiogram import Bot, Dispatcher, types
from aiogram.filters import Command
from aiogram.client.default import DefaultBotProperties
from aiogram.types import BotCommand

logging.basicConfig(
    level=logging.INFO,
    format="[%(asctime)s] %(levelname)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
log = logging.getLogger("tg-bot")

TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")

_raw_allowed_users = os.getenv("TELEGRAM_BOT_ALLOWED_USERS", "").strip()
ALLOWLIST_ENABLED = bool(_raw_allowed_users)


def _parse_allowed_users(raw: str) -> set[int]:
    allowed: set[int] = set()
    for part in raw.split(","):
        part = part.strip()
        if not part:
            continue
        try:
            allowed.add(int(part))
        except ValueError:
            log.warning("Ignoring invalid user id in TELEGRAM_BOT_ALLOWED_USERS")
    return allowed


ALLOWED_USERS = _parse_allowed_users(_raw_allowed_users)


def is_allowed(user_id: int | None) -> bool:
    # A set-but-unparseable allowlist denies everyone rather than falling open.
    if not ALLOWLIST_ENABLED:
        return True
    return user_id is not None and user_id in ALLOWED_USERS


bot = Bot(token=TOKEN, default=DefaultBotProperties(parse_mode="HTML"))
dp = Dispatcher()


@dp.message.middleware()
async def only_allowed(
    handler: Callable[[types.Message, dict[str, Any]], Awaitable[Any]],
    event: types.Message,
    data: dict[str, Any],
) -> Any:
    if not is_allowed(event.from_user.id if event.from_user else None):
        log.warning("Blocked message from a user outside TELEGRAM_BOT_ALLOWED_USERS")
        return None
    return await handler(event, data)


@dp.message(Command("start"))
async def cmd_start(message: types.Message) -> None:
    await message.answer("👋 Hello, world!")


@dp.message(Command("help"))
async def cmd_help(message: types.Message) -> None:
    await message.answer("<b>Commands</b>\n/start — greet\n/help — this message")


async def main() -> None:
    if not TOKEN:
        log.error("TELEGRAM_BOT_TOKEN is not set")
        sys.exit(1)
    await bot.set_my_commands([
        BotCommand(command="start", description="Greet"),
        BotCommand(command="help", description="Show commands"),
    ])
    log.info("Bot started")
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
