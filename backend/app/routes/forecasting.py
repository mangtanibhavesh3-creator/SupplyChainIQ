from pathlib import Path

import sys
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.services.permissions import require_roles

router = APIRouter(prefix="/forecasting", tags=["Forecasting"])

PROJECT_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(PROJECT_ROOT))

from ml.forecasting import predict_demand


class ForecastRequest(BaseModel):
    product_id: int = Field(gt=0)
    previous_month_sales: int = Field(ge=0)
    forecast_month: str


class ForecastResponse(BaseModel):
    product_id: int
    forecast_month: str
    predicted_demand: int


@router.post("/predict", response_model=ForecastResponse)
def forecast_demand(
    request: ForecastRequest,
    user=Depends(require_roles(
        "admin", "inventory_manager", "sales_manager"
    ))
):
    try:
        prediction = predict_demand(
            request.product_id,
            request.previous_month_sales,
            request.forecast_month
        )

        return {
            "product_id": request.product_id,
            "forecast_month": request.forecast_month,
            "predicted_demand": prediction
        }

    except (ValueError, FileNotFoundError) as error:
        raise HTTPException(status_code=400, detail=str(error))