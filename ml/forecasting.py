
from pathlib import Path

import joblib
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "data" / "sales_history.csv"
MODEL_DIR = BASE_DIR / "models"

FEATURES = ["month_index", "previous_month_sales"]


def prepare_data(group):
    group = group.sort_values("month").copy()
    group["month_index"] = range(len(group))
    group["previous_month_sales"] = group["units_sold"].shift(1)
    return group.dropna()


def train_model():
    df = pd.read_csv(DATA_FILE)
    df["month"] = pd.to_datetime(df["month"])

    models = {}

    for product_id, group in df.groupby("product_id"):
        data = prepare_data(group)

        train = data.iloc[:-2]
        test = data.iloc[-2:]

        model = LinearRegression()
        model.fit(train[FEATURES], train["units_sold"])

        predictions = model.predict(test[FEATURES])
        mae = mean_absolute_error(test["units_sold"], predictions)

        print(f"\nProduct ID: {product_id}")
        print("Actual:", test["units_sold"].tolist())
        print("Predicted:", predictions.round(2).tolist())
        print(f"MAE: {mae:.2f}")

        model.fit(data[FEATURES], data["units_sold"])
        models[int(product_id)] = model

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(models, MODEL_DIR / "demand_models.pkl")

    print("\nLinear regression models saved.")


def predict_demand(product_id, previous_month_sales, forecast_month):
    models = joblib.load(MODEL_DIR / "demand_models.pkl")

    product_id = int(product_id)

    if product_id not in models:
        raise ValueError("No model available for this product.")

    month = pd.to_datetime(forecast_month, format="%Y-%m")

    month_index = (month.year - 2026) * 12 + month.month - 7

    features = pd.DataFrame([{
        "month_index": month_index,
        "previous_month_sales": previous_month_sales
    }])

    prediction = models[product_id].predict(features)[0]

    return max(0, round(float(prediction)))