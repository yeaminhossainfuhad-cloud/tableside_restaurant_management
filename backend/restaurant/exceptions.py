from django.db.models import ProtectedError
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler


def api_exception_handler(exc, context):
    """Consistent JSON errors: {"detail": "..."} or field errors, never an HTML page."""
    if isinstance(exc, ProtectedError):
        return Response(
            {"detail": "This item is still in use and cannot be deleted. Remove or move the items that depend on it first."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    response = exception_handler(exc, context)
    if response is None:
        return Response({"detail": "Something went wrong on the server."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    if isinstance(response.data, list):
        response.data = {"detail": " ".join(str(e) for e in response.data)}
    return response
