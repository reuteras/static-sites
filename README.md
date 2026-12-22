# static-sites

Small static sites hosted on Cloudflare Workers (static files only, no code).
There is no build step: each directory is its own Worker, with its settings
in `wrangler.jsonc` and the files it serves in `public/`.

| Directory     | Sites                                                                                                       | What                                           |
|---------------|-------------------------------------------------------------------------------------------------------------|------------------------------------------------|
| `cdn.rwx.pw`  | <https://cdn.rwx.pw>                                                                                        | `images/pr.svg`, the BIMI logo of reuteras.net |
| `placeholder` | espressohouse.coffee, ongoing.today, reuteras.me, reuteras.net, reuteras.se, reuterås.se, each with `www.` | Placeholder page, `robots.txt`, `.well-known/` |
| `rwx.pw`      | <https://rwx.pw>                                                                                            | The same as `placeholder`, in its own Worker  |

- `https://cdn.rwx.pw/images/pr.svg` is in the DNS record
  `default._bimi.reuteras.net`. Don't move or rename the file.
- `_headers` sets the response headers and `_redirects` the redirects.
- `404.html` is served for unknown paths (`not_found_handling`).
- `robots.txt` and `.well-known/` in `placeholder` and `rwx.pw` are copies of the files in
  [reuteras.com](https://github.com/reuteras/reuteras.com)
  (`content/extras/`). `security.txt` is signed: copy it, don't edit it.

## Cloudflare settings

One Worker per directory, all connected to this repo (Workers & Pages →
the Worker → Settings → Build):

| Setting                      | Value                                                                              |
|------------------------------|------------------------------------------------------------------------------------|
| Worker name                  | `name` in `wrangler.jsonc`: `cdn-rwx-pw`, `static-sites` (for `placeholder`) or `rwx-pw` |
| Production branch            | `main`                                                                             |
| Builds for other branches    | Off                                                                                |
| Root directory               | The directory, for example `placeholder`                                           |
| Build command                | Empty                                                                              |
| Deploy command               | `npx wrangler@4.173.1 deploy` (the default takes the newest release, however new) |
| Build watch paths            | Include `<directory>/*`                                                            |

Custom domains of `static-sites`: all twelve names (`reuterås.se` as
`xn--reuters-jxa.se`). Dependabot doesn't update the wrangler version; bump
it by hand, to a release that is at least a week old.

## Checks

```bash
pre-commit run --all-files
diff -r placeholder/public/.well-known rwx.pw/public/.well-known    # no output
curl -sI https://cdn.rwx.pw/images/pr.svg    # Content-Type: image/svg+xml
```

## Issues

Open an issue for anything that is broken. Security problems: see
[SECURITY.md](SECURITY.md).
