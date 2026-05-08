from datetime import datetime, timedelta, timezone
from typing import List, Tuple
import models

# Touchpoint definitions: (number, name, days_after_purchase)
# Campaign spans 36 months (~3 years) across 7 touchpoints
TOUCHPOINTS = [
    (1, "Thank You + Review Request",  7),    # 1 week after purchase
    (2, "Care & Style Tips",           30),   # 1 month
    (3, "Cross-Sell Recommendation",   180),  # 6 months
    (4, "1-Year Anniversary",          365),  # 1 year
    (5, "Purchase Anniversary",        730),  # 2 years
    (6, "Holiday Inspiration",         912),  # ~2.5 years
    (7, "Win-Back Campaign",           1095), # 3 years
]


def get_due_touchpoint(customer: models.Customer) -> Tuple[int, str] | None:
    """
    Returns (touchpoint_number, touchpoint_name) if a touchpoint is due,
    or None if no touchpoint is due yet.
    """
    if customer.campaign_status != models.CampaignStatus.ACTIVE:
        return None

    now = datetime.now(timezone.utc)
    purchase_date = customer.purchase_date
    if purchase_date.tzinfo is None:
        purchase_date = purchase_date.replace(tzinfo=timezone.utc)

    days_since_purchase = (now - purchase_date).days
    next_tp_number = customer.current_touchpoint + 1

    if next_tp_number > 7:
        return None  # All touchpoints completed

    for tp_num, tp_name, tp_days in TOUCHPOINTS:
        if tp_num == next_tp_number and days_since_purchase >= tp_days:
            return (tp_num, tp_name)

    return None


def get_next_touchpoint_info(customer: models.Customer) -> dict:
    """Returns info about the next upcoming touchpoint for display."""
    if customer.campaign_status != models.CampaignStatus.ACTIVE:
        return {"name": "Campaign complete", "days_until": None, "overdue": False}

    now = datetime.now(timezone.utc)
    purchase_date = customer.purchase_date
    if purchase_date.tzinfo is None:
        purchase_date = purchase_date.replace(tzinfo=timezone.utc)

    days_since_purchase = (now - purchase_date).days
    next_tp_number = customer.current_touchpoint + 1

    if next_tp_number > 7:
        return {"name": "All touchpoints complete", "days_until": None, "overdue": False}

    for tp_num, tp_name, tp_days in TOUCHPOINTS:
        if tp_num == next_tp_number:
            days_until = tp_days - days_since_purchase
            return {
                "name": tp_name,
                "days_until": days_until,
                "overdue": days_until <= 0,
                "touchpoint_number": tp_num,
            }

    return {"name": "Unknown", "days_until": None, "overdue": False}


def get_touchpoint_name(number: int) -> str:
    for tp_num, tp_name, _ in TOUCHPOINTS:
        if tp_num == number:
            return tp_name
    return f"Touchpoint {number}"
