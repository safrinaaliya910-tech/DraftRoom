import logging
from typing import Optional, Any
from google import genai
from google.genai import types
from google.genai.errors import APIError, ClientError, ServerError

from ..core.config import settings

logger = logging.getLogger("draftroom.gemini")


class GeminiConfigurationError(Exception):
    """Raised when the Gemini API key or required configuration is missing."""
    pass


class GeminiAPIError(Exception):
    """Raised when the Gemini API returns an error or encounters network failure."""
    def __init__(self, message: str, status_code: int = 502, details: Optional[str] = None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.details = details


class GeminiService:
    """Production-grade wrapper for Google's official GenAI SDK."""

    def __init__(self, api_key: Optional[str] = None, model: Optional[str] = None, client: Optional[Any] = None):
        self._api_key = api_key or settings.GEMINI_API_KEY
        self.model = model or settings.GEMINI_MODEL
        self._client = client

    @property
    def is_configured(self) -> bool:
        if self._client is not None:
            return True
        val = (self._api_key or "").strip()
        return bool(val and val.upper() not in {"YOUR_API_KEY_HERE", "NONE", "PLACEHOLDER", "TEST"} and len(val) >= 10)

    def _get_client(self) -> genai.Client:
        if self._client is not None:
            return self._client

        if not self.is_configured:
            raise GeminiConfigurationError(
                "Gemini API key is not configured. Please open the .env file in the project root, "
                "set GEMINI_API_KEY=your_actual_key, and save the file."
            )

        try:
            return genai.Client(api_key=self._api_key.strip())
        except Exception as e:
            logger.error(f"Failed to initialize Gemini Client: {e}")
            raise GeminiConfigurationError(f"Could not initialize Gemini Client: {str(e)}")

    def generate_text(
        self,
        prompt: str,
        temperature: float = 0.7,
        max_output_tokens: int = 2048,
        model_override: Optional[str] = None,
    ) -> str:
        """
        Executes a server-side text generation request using the official Google GenAI SDK.
        Applies temperature controls and validates responses.
        """
        target_model = model_override or self.model
        client = self._get_client()

        # Clamp temperature between 0.0 and 1.0
        safe_temp = max(0.0, min(1.0, float(temperature)))

        config = types.GenerateContentConfig(
            temperature=safe_temp,
            max_output_tokens=max_output_tokens,
        )

        try:
            logger.info(f"Dispatching Gemini request: model={target_model}, temp={safe_temp}")
            response = client.models.generate_content(
                model=target_model,
                contents=prompt,
                config=config,
            )

            if not response or not response.text:
                raise GeminiAPIError("Gemini generated an empty response or the content was filtered by safety policies.")

            return response.text.strip()

        except APIError as api_err:
            err_msg = str(api_err)
            logger.error(f"Gemini API error occurred: {err_msg}")
            
            # Identify common API failures
            if "API_KEY_INVALID" in err_msg or "401" in err_msg or "403" in err_msg:
                raise GeminiAPIError(
                    "The configured Gemini API key is invalid or lacks necessary permissions. Please check your .env configuration.",
                    status_code=401,
                    details=err_msg
                )
            elif "RESOURCE_EXHAUSTED" in err_msg or "429" in err_msg or "quota" in err_msg.lower():
                raise GeminiAPIError(
                    "Gemini API rate limit or project quota has been reached. Please pause a moment before requesting another generation.",
                    status_code=429,
                    details=err_msg
                )
            elif "not found" in err_msg.lower() or "404" in err_msg:
                raise GeminiAPIError(
                    f"Model '{target_model}' was not found or is unavailable for this API key tier. Try setting GEMINI_MODEL=gemini-2.5-flash in .env.",
                    status_code=404,
                    details=err_msg
                )
            else:
                raise GeminiAPIError(
                    f"Gemini API returned an error: {api_err.message if hasattr(api_err, 'message') else str(api_err)}",
                    status_code=502,
                    details=err_msg
                )

        except (ClientError, ServerError) as conn_err:
            logger.error(f"Network / Client error connecting to Gemini API: {conn_err}")
            raise GeminiAPIError(
                f"Failed to communicate with Google Gemini services: {str(conn_err)}",
                status_code=503,
                details=str(conn_err)
            )

        except GeminiConfigurationError:
            raise

        except Exception as generic_err:
            logger.error(f"Unexpected error in Gemini generation: {generic_err}", exc_info=True)
            raise GeminiAPIError(
                f"An unexpected error occurred while generating content: {str(generic_err)}",
                status_code=500,
                details=str(generic_err)
            )


# Global service instance
_gemini_service_instance: Optional[GeminiService] = None


def get_gemini_service() -> GeminiService:
    global _gemini_service_instance
    if _gemini_service_instance is None:
        _gemini_service_instance = GeminiService()
    return _gemini_service_instance


def set_gemini_service(service: GeminiService) -> None:
    """Allows test suites to inject a mocked GeminiService."""
    global _gemini_service_instance
    _gemini_service_instance = service
