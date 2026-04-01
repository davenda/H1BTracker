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

# Get all env vars and show decrypted values for relevant ones
s, data = vercel("GET", f"/v9/projects/{PROJECT}/env?decrypt=true")
sys.stderr.write(f"GET envs (decrypt): {s}\n")
for e in data.get('envs', []):
    key = e['key']
    if key in ('DATABASE_URL', 'TURSO_AUTH_TOKEN', 'AUTH_SECRET', 'AUTH_URL', 'AUTH_TRUST_HOST'):
        val = e.get('value', '[encrypted]')
        targets = e.get('target', [])
        sys.stderr.write(f"  {key} target={targets} value_tail=[{val[-20:] if val else 'NONE'}] len={len(val or '')}\n")

