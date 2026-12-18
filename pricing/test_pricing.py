import pytest
from pricing_engine import suggest_wage

G = {'requiredSkill': 'Plumbing', 'durationHours': 2, 'urgency': 'Normal', 'startTime': '2026-11-20T09:00:00Z'}  # a Friday


def test_short_job_premium():
    r = suggest_wage(G)  # 200 * 2 * 1.10 = 440
    assert r['suggestedWage'] == 440 and any(f['name'] == 'Short-job premium' for f in r['factors'])


def test_urgency_and_weekend():
    r = suggest_wage({**G, 'urgency': 'High', 'startTime': '2026-11-21T09:00:00Z'})  # 200*2*(1+.10+.25+.10)=580
    assert r['suggestedWage'] == 580
    assert {f['name'] for f in r['factors']} >= {'High urgency', 'Weekend demand'}


def test_long_job_discount_and_unknown_skill_default():
    assert suggest_wage({**G, 'requiredSkill': 'Origami', 'durationHours': 6})['suggestedWage'] == 860  # 150*6*.95 = 855 -> 860 (half up)


@pytest.mark.parametrize('bad', [{'durationHours': 0}, {'urgency': 'Now'}, {'requiredSkill': ''}, {'startTime': 'nope'}])
def test_invalid_input(bad):
    with pytest.raises(ValueError):
        suggest_wage({**G, **bad})
