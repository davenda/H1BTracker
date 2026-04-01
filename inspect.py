import json, urllib.request, urllib.error, sys, time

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

# Get latest deployment to find the git ref
s, data = vercel("GET", f"/v6/deployments?projectId={PROJECT}&limit=1")
latest = data['deployments'][0]
sys.stderr.write(f"Latest: {latest['uid']} url={latest.get('url','')}\n")

# Get full deployment details to find git source
s2, dep = vercel("GET", f"/v13/deployments/{latest['uid']}")
sys.stderr.write(f"Full deploy keys: {list(dep.keys())}\n")
git = dep.get('gitSource') or dep.get('meta', {})
sys.stderr.write(f"gitSource: {git}\n")
sys.stderr.write(f"meta: {dep.get('meta', {})}\n")

# Print the project info
s3, proj = vercel("GET", f"/v9/projects/{PROJECT}")
sys.stderr.write(f"Project link: {proj.get('link', {})}\n")

