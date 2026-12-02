from unittest.mock import AsyncMock, MagicMock

import pytest

import app.bot as bot_module
from app.bot import cmd_start, cmd_help, is_allowed


def _message(chat_id: int = 42) -> MagicMock:
    m = MagicMock()
    m.chat.id = chat_id
    m.answer = AsyncMock()
    return m


@pytest.mark.asyncio
async def test_start_greets():
    m = _message()
    await cmd_start(m)
    m.answer.assert_awaited_once()
    assert "Hello" in m.answer.await_args.args[0]


@pytest.mark.asyncio
async def test_help_lists_commands():
    m = _message()
    await cmd_help(m)
    text = m.answer.await_args.args[0]
    assert "/start" in text
    assert "/help" in text


def test_parse_allowed_users():
    assert bot_module._parse_allowed_users("1, 2 ,3") == {1, 2, 3}
    assert bot_module._parse_allowed_users("") == set()
    assert bot_module._parse_allowed_users("1, nope, 2") == {1, 2}


def test_allowlist_disabled_allows_everyone(monkeypatch):
    monkeypatch.setattr(bot_module, "ALLOWLIST_ENABLED", False)
    assert is_allowed(999) is True
    assert is_allowed(None) is True


def test_allowlist_enabled_only_allows_listed_users(monkeypatch):
    monkeypatch.setattr(bot_module, "ALLOWLIST_ENABLED", True)
    monkeypatch.setattr(bot_module, "ALLOWED_USERS", {1, 2})
    assert is_allowed(1) is True
    assert is_allowed(3) is False
    assert is_allowed(None) is False


@pytest.mark.asyncio
async def test_middleware_drops_unlisted_users(monkeypatch):
    monkeypatch.setattr(bot_module, "ALLOWLIST_ENABLED", True)
    monkeypatch.setattr(bot_module, "ALLOWED_USERS", {1})

    handler = AsyncMock()
    message = MagicMock()
    message.from_user.id = 2

    assert await bot_module.only_allowed(handler, message, {}) is None
    handler.assert_not_awaited()


@pytest.mark.asyncio
async def test_middleware_passes_listed_users(monkeypatch):
    monkeypatch.setattr(bot_module, "ALLOWLIST_ENABLED", True)
    monkeypatch.setattr(bot_module, "ALLOWED_USERS", {1})

    handler = AsyncMock(return_value="handled")
    message = MagicMock()
    message.from_user.id = 1

    assert await bot_module.only_allowed(handler, message, {}) == "handled"
    handler.assert_awaited_once()
