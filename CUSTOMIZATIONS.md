# WeKan customizations

Source fork: https://github.com/mehrabzn/wekan branch `main`
Source commit: `e1f5738257fbfcc09916978752d254c849fafe57` (2026-12-08)

## Theme

`client/components/main/modern-theme.css` is the dark theme added on the fork.
It is not forced on every session. `imports/enterprise/client/dark-theme.css`
applies those colors when `html` has the class `enterprise-theme-dark`.
The Enterprise shell has a Light / Dark control that sets the class and
remembers it in `localStorage` under `epm-theme`.

The upstream `Dockerfile` still packages a prebuilt WeKan release and does not
compile this repository. Use `deploy/Dockerfile` so the theme and the
enterprise modules are actually in the image.

## Chat and letters

`imports/features/chat` and `imports/features/letters` are loaded from the
client and server entry points. They re-export the live enterprise
collections. The screens, routes and menu link are:

- route `/enterprise` (and `/enterprise/<section>`)
- header icon (th-large) to `/enterprise`
- implementation in `imports/enterprise`

The old Blaze templates in those folders are not registered. They were
placeholders without helpers. The working UI is `enterpriseShell`.
