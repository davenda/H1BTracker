import json, urllib.request, urllib.error, sys

with open('/Users/dave/Library/Application Support/com.vercel.cli/auth.json') as f:
    va = json.load(f)
vercel_token = va['token']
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

# Get env var IDs
s, data = vercel("GET", f"/v9/projects/{PROJECT}/env")
envs = {e['key']: e for e in data.get('envs', [])}

# Fetch each sensitive one individually with decrypt
for key in ('TURSO_AUTH_TOKEN', 'AUTH_SECRET', 'DATABASE_URL'):
    e = envs.get(key)
    if not e:
        sys.stderr.write(f"{key}: NOT FOUND\n")
        continue
    eid = e['id']
    s2, d2 = vercel("GET", f"/v9/projects/{PROJECT}/env/{eid}?decrypt=true")
    val = d2.get('value', '')
    sys.stderr.write(f"{key}: id={eid} len={len(val)} ends=[{repr(val[-6:])}]\n")

