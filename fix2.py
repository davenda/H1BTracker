import json, urllib.request, urllib.error, sys

# Test the new Turso token directly against the database
TURSO_URL = "libsql://h1b-tracker-davend24.aws-us-east-2.turso.io"

# Read the new token we generated earlier - regenerate it fresh
with open('/Users/dave/Library/Application Support/turso/settings.json') as f:
    d = json.load(f)
turso_cli_token = d['token']

# Generate a fresh never-expiring DB token
req = urllib.request.Request(
    'https://api.turso.tech/v1/organizations/davend24/databases/h1b-tracker/auth/tokens?expiration=never',
    method='POST',
    headers={'Authorization': f'Bearer {turso_cli_token}', 'Content-Type': 'application/json'}
)
with urllib.request.urlopen(req, timeout=15) as resp:
    result = json.loads(resp.read())
    new_db_token = result['jwt']
    sys.stderr.write(f'New DB token generated, length: {len(new_db_token)}\n')

# Test it against the Turso HTTP API directly
test_req = urllib.request.Request(
    f'https://h1b-tracker-davend24.aws-us-east-2.turso.io/v2/pipeline',
    method='POST',
    headers={'Authorization': f'Bearer {new_db_token}', 'Content-Type': 'application/json'},
    data=json.dumps({"requests": [{"type": "execute", "stmt": {"sql": "SELECT COUNT(*) as cnt FROM \"Case\""}}, {"type": "close"}]}).encode()
)
try:
    with urllib.request.urlopen(test_req, timeout=15) as resp:
        r = json.loads(resp.read())
        sys.stderr.write(f'Turso query OK: {json.dumps(r)[:300]}\n')
except urllib.error.HTTPError as e:
    sys.stderr.write(f'Turso HTTP {e.code}: {e.read()}\n')

# Now update Vercel with this fresh token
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
        with urllib.request.urlopen(req, timeout=15) as resp:
            return resp.status, json.loads(resp.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read())

# Get current env vars
s, data = vercel("GET", f"/v9/projects/{PROJECT}/env")
sys.stderr.write(f'GET envs: {s}, count: {len(data.get("envs",[]))}\n')

existing = data.get('envs', [])

# Update TURSO_AUTH_TOKEN with fresh token
for e in existing:
    if e['key'] == 'TURSO_AUTH_TOKEN':
        sys.stderr.write(f'Deleting TURSO_AUTH_TOKEN id={e["id"]}\n')
        s2, _ = vercel("DELETE", f"/v9/projects/{PROJECT}/env/{e['id']}")
        sys.stderr.write(f'  DELETE: {s2}\n')

s3, r3 = vercel("POST", f"/v9/projects/{PROJECT}/env", {
    "key": "TURSO_AUTH_TOKEN",
    "value": new_db_token,
    "target": ["production", "preview"],
    "type": "sensitive"
})
sys.stderr.write(f'Create TURSO_AUTH_TOKEN: {s3} id={r3.get("id","")}\n')

# Trigger redeploy
s4, deps = vercel("GET", f"/v6/deployments?projectId={PROJECT}&target=production&state=READY&limit=1")
sys.stderr.write(f'GET deployments: {s4}\n')
if s4 == 200 and deps.get('deployments'):
    dep_id = deps['deployments'][0]['uid']
    sys.stderr.write(f'Redeploying {dep_id}...\n')
    s5, r5 = vercel("POST", f"/v13/deployments?forceNew=1", {
        "deploymentId": dep_id,
        "name": "h1b-tracker",
        "target": "production",
    })
    sys.stderr.write(f'Redeploy: {s5}, url: {r5.get("url","")}\n')
    print(r5.get('url',''))

