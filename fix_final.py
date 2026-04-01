import json, urllib.request, urllib.error, sys

with open('/Users/dave/Library/Application Support/com.vercel.cli/auth.json') as f:
    va = json.load(f)
with open('/Users/dave/Library/Application Support/turso/settings.json') as f:
    td = json.load(f)

vercel_token = va['token']
turso_cli_token = td['token']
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

# Generate fresh never-expiring Turso token
req = urllib.request.Request(
    'https://api.turso.tech/v1/organizations/davend24/databases/h1b-tracker/auth/tokens?expiration=never',
    method='POST',
    headers={'Authorization': f'Bearer {turso_cli_token}', 'Content-Type': 'application/json'}
)
with urllib.request.urlopen(req, timeout=15) as resp:
    new_turso_token = json.loads(resp.read())['jwt']
sys.stderr.write(f"Fresh Turso token len={len(new_turso_token)}\n")

# Get current env var IDs
s, data = vercel("GET", f"/v9/projects/{PROJECT}/env")
envs = {e['key']: e for e in data.get('envs', [])}

# These need to be fixed - use "encrypted" type which the API supports
FIXES = [
    {
        "key":    "TURSO_AUTH_TOKEN",
        "value":  new_turso_token,
        "target": ["production", "preview"],
        "type":   "encrypted",   # use encrypted, not sensitive
    },
    {
        "key":    "AUTH_SECRET",
        "value":  "BiV8SZFEtvcmlJvuizuaZRwD+Bau7YVcKjW0RsbG3E0=",
        "target": ["production", "preview"],
        "type":   "encrypted",
    },
]

for fix in FIXES:
    key = fix['key']
    e = envs.get(key)
    if e:
        sys.stderr.write(f"Deleting {key} id={e['id']}...\n")
        s2, _ = vercel("DELETE", f"/v9/projects/{PROJECT}/env/{e['id']}")
        sys.stderr.write(f"  DELETE: {s2}\n")

    sys.stderr.write(f"Creating {key} type={fix['type']}...\n")
    s3, r3 = vercel("POST", f"/v9/projects/{PROJECT}/env", fix)
    sys.stderr.write(f"  POST: {s3} id={r3.get('id','')} err={r3.get('error','')}\n")

    # Verify
    s4, data4 = vercel("GET", f"/v9/projects/{PROJECT}/env")
    envs4 = {e['key']: e for e in data4.get('envs', [])}
    if key in envs4:
        s5, r5 = vercel("GET", f"/v9/projects/{PROJECT}/env/{envs4[key]['id']}?decrypt=true")
        val = r5.get('value', '')
        sys.stderr.write(f"  Verify {key}: len={len(val)} ends=[{repr(val[-10:])}]\n")

# Now trigger a NEW build (not a redeploy) using the Vercel CLI's deploy endpoint
# by making a completely new deployment request with the git commit
sys.stderr.write("\nTriggering fresh production deployment...\n")

# Get the git info from the latest deploy
s6, deps = vercel("GET", f"/v6/deployments?projectId={PROJECT}&limit=1")
latest = deps['deployments'][0]
meta = latest.get('meta', {})
git_ref = meta.get('gitCommitRef', 'main')
git_sha = meta.get('gitCommitSha', '')
sys.stderr.write(f"Git ref: {git_ref} sha: {git_sha}\n")

# Use the correct redeploy endpoint with buildCache=false to force a full rebuild
s7, r7 = vercel("POST", f"/v13/deployments?forceNew=1&skipAutoAssignCustomDomains=0", {
    "deploymentId": latest['uid'],
    "name": "h1b-tracker",
    "target": "production",
    "buildCache": False,
})
sys.stderr.write(f"Redeploy: {s7} url={r7.get('url', str(r7)[:200])}\n")
print(r7.get('url',''))

