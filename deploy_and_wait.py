import json, urllib.request, urllib.error, sys, time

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

# Get the latest READY production deployment
s, deps = vercel("GET", f"/v6/deployments?projectId={PROJECT}&limit=5&state=READY&target=production")
sys.stderr.write(f"Deployments: {s}\n")
for d in deps.get('deployments', []):
    sys.stderr.write(f"  {d['uid']} {d.get('url','')}\n")

latest = deps['deployments'][0]
dep_id = latest['uid']
sys.stderr.write(f"\nRedeploying {dep_id}...\n")

s2, r2 = vercel("POST", f"/v13/deployments?forceNew=1", {
    "deploymentId": dep_id,
    "name": "h1b-tracker",
    "target": "production",
})
sys.stderr.write(f"Redeploy: {s2}\n")
new_url = r2.get('url', '')
new_id  = r2.get('id', r2.get('uid', ''))
sys.stderr.write(f"New deployment: {new_id} -> {new_url}\n")

if s2 not in (200, 201):
    sys.stderr.write(f"Error: {r2}\n")
    sys.exit(1)

# Poll until READY
sys.stderr.write("Waiting for build to complete...\n")
for i in range(20):
    time.sleep(15)
    s3, d3 = vercel("GET", f"/v13/deployments/{new_id}")
    state = d3.get('readyState', '?')
    sys.stderr.write(f"  [{(i+1)*15}s] state={state}\n")
    if state == 'READY':
        sys.stderr.write(f"Build complete! Testing API...\n")
        # Hit the prod API
        test = urllib.request.Request(
            "https://h1b-tracker.vercel.app/api/cases",
            headers={"Accept": "application/json"}
        )
        try:
            with urllib.request.urlopen(test, timeout=15) as resp:
                body = resp.read().decode()
                sys.stderr.write(f"API response (first 200): {body[:200]}\n")
                print("SUCCESS: " + body[:100])
        except urllib.error.HTTPError as e:
            sys.stderr.write(f"API HTTP {e.code}: {e.read()[:200]}\n")
        break
    elif state in ('ERROR', 'CANCELED'):
        sys.stderr.write(f"Build failed with state: {state}\n")
        sys.exit(1)

