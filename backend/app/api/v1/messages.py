"""Chat endpoints: message history, sending, and conversation list."""

from typing import Annotated

from fastapi import APIRouter, Query, status

from app.api.deps import CurrentUser, ExploreServiceDep, PaginationParams
from app.schemas.common import ApiErrorResponse
from app.schemas.message import (
    MessageCreateRequest,
    MessageResponse,
    PaginatedConversationResponse,
    PaginatedMessageResponse,
)

router = APIRouter(tags=["messages"])


@router.get(
    "/messages",
    response_model=PaginatedMessageResponse,
    summary="Message history for one chat",
    responses={
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
        status.HTTP_403_FORBIDDEN: {"model": ApiErrorResponse},
    },
)
async def get_messages(
    service: ExploreServiceDep,
    current_user: CurrentUser,
    pagination: PaginationParams,
    chat_id: Annotated[str, Query(min_length=1, max_length=255)],
) -> PaginatedMessageResponse:
    messages, total = await service.get_messages_for_chat(
        chat_id,
        viewer_id=current_user,
        page=pagination.page,
        page_size=pagination.page_size,
    )
    return PaginatedMessageResponse.build(
        messages, total, pagination.page, pagination.page_size
    )


@router.post(
    "/messages",
    response_model=MessageResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Send a message",
    responses={
        status.HTTP_400_BAD_REQUEST: {"model": ApiErrorResponse},
        status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse},
        status.HTTP_403_FORBIDDEN: {"model": ApiErrorResponse},
    },
)
async def send_message(
    payload: MessageCreateRequest,
    service: ExploreServiceDep,
    current_user: CurrentUser,
) -> MessageResponse:
    """The sender is the authenticated caller; the body carries no author field."""
    return await service.send_message(payload, sender_id=current_user)


@router.get(
    "/conversations",
    response_model=PaginatedConversationResponse,
    summary="Conversations visible to the caller",
    responses={status.HTTP_401_UNAUTHORIZED: {"model": ApiErrorResponse}},
)
async def get_conversations(
    service: ExploreServiceDep,
    current_user: CurrentUser,
    pagination: PaginationParams,
) -> PaginatedConversationResponse:
    conversations, total = await service.get_conversations(
        viewer_id=current_user,
        page=pagination.page,
        page_size=pagination.page_size,
    )
    return PaginatedConversationResponse.build(
        conversations, total, pagination.page, pagination.page_size
    )
