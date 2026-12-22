# static-sites

Small static sites hosted on Cloudflare Pages. There is no build step: each
directory is served as it is, and each is its own Pages project.

| Directory     | Sites                                                                                                       | What                                           |
|---------------|-------------------------------------------------------------------------------------------------------------|------------------------------------------------|
| `cdn.rwx.pw`  | <https://cdn.rwx.pw>                                                                                        | `images/pr.svg`, the BIMI logo of reuteras.net |
| `placeholder` | espressohouse.coffee, ongoing.today, reuteras.me, reuteras.net, reuteras.se, reuterås.se, each with `www.` | Placeholder page, `robots.txt`, `.well-known/` |
| `rwx.pw`      | <https://rwx.pw>                                                                                            | The same as `placeholder`, in its own project  |

- `https://cdn.rwx.pw/images/pr.svg` is in the DNS record
  `default._bimi.reuteras.net`. Don't move or rename the file.
- `_headers` sets the response headers and `_redirects` the redirects.
- Keep a `404.html` in every directory. Without one, Pages treats the site as
  a single-page app and answers unknown paths with the front page.
- `robots.txt` and `.well-known/` in `placeholder` and `rwx.pw` are copies of the files in
  [reuteras.com](https://github.com/reuteras/reuteras.com)
  (`content/extras/`). `security.txt` is signed: copy it, don't edit it.

## Cloudflare Pages settings

One project per directory, all connected to this repo:

- Production branch: `main`
- Build command: `exit 0`
- Build output directory: the directory name, for example `cdn.rwx.pw`
- Build watch paths: include `<directory>/*`
- Custom domains of `placeholder`: all twelve names (`reuterås.se` as
  `xn--reuters-jxa.se`)

## Checks

```bash
pre-commit run --all-files
diff -r placeholder/.well-known rwx.pw/.well-known    # no output
curl -sI https://cdn.rwx.pw/images/pr.svg    # Content-Type: image/svg+xml
```

## Issues

Open an issue for anything that is broken. Security problems: see
[SECURITY.md](SECURITY.md).
