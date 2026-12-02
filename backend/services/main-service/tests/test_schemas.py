import pytest
from pydantic import ValidationError

from app.schemas.note import NoteCreate, NoteUpdate


def test_create_requires_title():
    with pytest.raises(ValidationError):
        NoteCreate(title="")


def test_create_defaults_body_to_empty_string():
    note = NoteCreate(title="Title")
    assert note.body == ""


def test_create_rejects_oversized_fields():
    with pytest.raises(ValidationError):
        NoteCreate(title="x" * 201)
    with pytest.raises(ValidationError):
        NoteCreate(title="ok", body="x" * 10_001)


def test_update_allows_partial_payload():
    assert NoteUpdate().model_dump(exclude_unset=True) == {}
    assert NoteUpdate(body="new").model_dump(exclude_unset=True) == {"body": "new"}


def test_update_still_validates_title():
    with pytest.raises(ValidationError):
        NoteUpdate(title="")
