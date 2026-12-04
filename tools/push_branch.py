#!/usr/bin/env python3
"""Push a manifest of changed files to a branch via the GitHub Git Data API.

Usage: push_branch.py <owner/repo> <branch> <local-root> <manifest-file> "<message>"
Manifest: one repo-relative path per line (files only; additions/updates).
Auth reuses the custom.github connector surrogate — no raw token handling.
"""
import base64, json, os, sys, urllib.request, urllib.error
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

API = "https://api.github.com"
PROVIDER = "custom.github"
HOSTS = ["api.github.com"]

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused")

def call(method, path, body=None):
    url = API + path
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    if data:
        req.add_header("Content-Type", "application/json")
    add_surrogate_to_request(req, PROVIDER, allowed_hosts=HOSTS)
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=180) as resp:
            return resp.status, read_json_response(resp)
    except urllib.error.HTTPError as e:
        try:
            payload = json.loads(e.read().decode() or "{}")
        except Exception:
            payload = {}
        return e.code, payload

def main():
    full, branch, root, manifest, message = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
    paths = [l.strip() for l in open(manifest) if l.strip()]
    st, ref = call("GET", "/repos/%s/git/ref/heads/%s" % (full, branch))
    if st != 200:
        print(json.dumps({"status": st, "stage": "ref", "message": ref.get("message")})); return 1
    head_sha = ref["object"]["sha"]
    st, commit = call("GET", "/repos/%s/git/commits/%s" % (full, head_sha))
    base_tree = commit["tree"]["sha"]
    print(json.dumps({"head": head_sha, "base_tree": base_tree, "files": len(paths)}), flush=True)

    tree_items = []
    for rel in paths:
        raw = open(os.path.join(root, rel), "rb").read()
        st, r = call("POST", "/repos/%s/git/blobs" % full,
                     {"content": base64.b64encode(raw).decode(), "encoding": "base64"})
        if st not in (200, 201):
            print(json.dumps({"status": st, "stage": "blob", "file": rel, "message": r.get("message")})); return 1
        tree_items.append({"path": rel, "mode": "100644", "type": "blob", "sha": r["sha"]})
        print(json.dumps({"blob_ok": rel, "bytes": len(raw)}), flush=True)

    st, r = call("POST", "/repos/%s/git/trees" % full, {"base_tree": base_tree, "tree": tree_items})
    if st not in (200, 201):
        print(json.dumps({"status": st, "stage": "tree", "message": r.get("message")})); return 1
    st, r = call("POST", "/repos/%s/git/commits" % full,
                 {"message": message, "tree": r["sha"], "parents": [head_sha]})
    if st not in (200, 201):
        print(json.dumps({"status": st, "stage": "commit", "message": r.get("message")})); return 1
    commit_sha = r["sha"]
    st, r = call("PATCH", "/repos/%s/git/refs/heads/%s" % (full, branch), {"sha": commit_sha})
    print(json.dumps({"status": st, "stage": "ref-update", "commit": commit_sha, "message": r.get("message")}))
    return 0 if st in (200, 201) else 1

if __name__ == "__main__":
    sys.exit(main())
