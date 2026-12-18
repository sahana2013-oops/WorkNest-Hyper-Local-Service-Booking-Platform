"""E3 Pricing Engine: gig details -> suggested wage plus the factors used. It checks no rules and ranks no workers."""
BASE_RATE = {  # Rs per hour by skill (proposal; replace with data)
    'plumbing': 200, 'plumber': 200, 'electrician': 220, 'electrical': 220, 'cleaning': 150, 'painting': 180, 'painter': 180,
    'carpenter': 210, 'moving': 170, 'driving': 160, 'tutoring': 300, 'photography': 400, 'design': 350, 'event help': 160,
}
DEFAULT_RATE = 150
URGENCY = {'High': 0.25, 'Normal': 0.0, 'Low': -0.05}
PARAM_ID = 'PRICE-v1'


def suggest_wage(gig):
    """O(f) per gig (f = number of factors). Raises ValueError on invalid input."""
    from datetime import datetime
    try:
        hours = float(gig['durationHours']); skill = str(gig['requiredSkill']).strip(); urgency = gig['urgency']
        start = datetime.fromisoformat(str(gig['startTime']).replace('Z', '+00:00'))
    except (KeyError, TypeError, ValueError):
        raise ValueError('requiredSkill, durationHours, urgency and startTime are required')
    if hours <= 0 or not skill or urgency not in URGENCY:
        raise ValueError('invalid durationHours, requiredSkill or urgency')
    base = BASE_RATE.get(skill.lower(), DEFAULT_RATE)
    factors = [{'name': f'Base rate for {skill}', 'effect': f'Rs {base} per hour'}, {'name': 'Duration', 'effect': f'{hours:g} hours'}]
    mult = 1.0
    if hours <= 2.5:
        mult += 0.10; factors.append({'name': 'Short-job premium', 'effect': '+10%'})
    elif hours >= 5:
        mult -= 0.05; factors.append({'name': 'Long-job discount', 'effect': '-5%'})
    if URGENCY[urgency]:
        mult += URGENCY[urgency]; factors.append({'name': f'{urgency} urgency', 'effect': f'{URGENCY[urgency]:+.0%}'})
    if start.weekday() >= 5:  # weekend demand
        mult += 0.10; factors.append({'name': 'Weekend demand', 'effect': '+10%'})
    wage = max(10, int(base * hours * mult / 10 + 0.5) * 10)  # round half up to the nearest Rs 10
    return {'suggestedWage': wage, 'factors': factors, 'paramId': PARAM_ID}


def create_app():
    from flask import Flask, jsonify, request
    app = Flask(__name__)

    @app.post('/suggest-wage')
    def suggest():
        try:
            return jsonify(suggest_wage(request.get_json(force=True, silent=True) or {}))
        except ValueError as e:
            return jsonify({'ok': False, 'code': 'INVALID_INPUT', 'ruleId': None, 'message': str(e)}), 400

    return app


if __name__ == '__main__':
    create_app().run(port=5001)
