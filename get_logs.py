import json, urllib.request, urllib.error, sys

with open('/Users/dave/Library/Application Support/com.vercel.cli/auth.json') as f:
    vercel_token = json.load(f)['token']

PROJECT = "prj_fb8lueOY59wDlo0aW96xgLWAGyw2"
TEAM    = "team_GzaLjPoK4Y39mV8ULtfLvFW4"

def vercel(method, path, body=None):
    sep = '&' if '?' in path else '?'
    url = f"https://api.vercel.com{path}{sep}teamId={TEAM}"
    req = urllib.request.Request(
        url, method=method,
        headers={'Authorization': f'Bearer {vercel_token}', 'Content-Type': 'application/json'},
        data=json.dumps(body).encode() if body else None
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return resp.status, json.loads(resp.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read())

# Get latest deployment
s, deps = vercel("GET", f"/v6/deployments?projectId={PROJECT}&limit=1")
latest = deps['deployments'][0]
dep_id = latest['uid']
sys.stderr.write(f"Latest deployment: {dep_id}\n")

# Get runtime logs
s2, logs = vercel("GET", f"/v2/deployments/{dep_id}/events?limit=50")
sys.stderr.write(f"Logs status: {s2}\n")
sys.stderr.write(f"Log keys: {list(logs.keys()) if isinstance(logs, dict) else 'list'}\n")

if isinstance(logs, list):
    for entry in logs[-20:]:
        text = entry.get('text','') or entry.get('payload',{}).get('text','')
        if text:
            sys.stderr.write(f"  {text[:200]}\n")
elif isinstance(logs, dict):
    for entry in logs.get('events', logs.get('logs', []))[-20:]:
        text = entry.get('text','') or str(entry)[:200]
        sys.stderr.write(f"  {text[:200]}\n")

