# Security

The enterprise methods enforce authorization on the server. Hiding a button
is not the control.

- Grants come from roles. A project member does not receive another project's tasks.
- Site administrators bypass grants. That is deliberate so the instance can be recovered.
- Disabled users fail `Accounts.validateLoginAttempt` and `enterprise.invoke`.
- IP allow/deny is applied to login and to enterprise calls. Deny wins. An empty allow list means "no allow restriction".
- Rate limit is in memory, per user, per process. It resets on restart and is not shared across multiple Node processes.
- Passwords set through `users.password` must meet the configured length and character-class policy. The enterprise service does not replace WeKan's own password policy on the normal registration form.
- Uploads check extension and size. The download response is an attachment with `nosniff`. HTML and SVG are not default-allowed.
- Webhook URLs must be http(s). Literal private, link-local and metadata addresses are rejected. If DNS resolution is available, a name that resolves to a private address is rejected at send time.
- Letter history is a hash chain. The signature is Ed25519 over a canonical JSON snapshot. A picture of a signature is not stored and is not treated as a signature.
- Private keys and the KEK are not written to logs by this module. The KEK is read from `ENTERPRISE_KEK` (64 hex characters) or `ENTERPRISE_KEK_FILE`. If it is missing, signing, TLS private-key storage and encrypted backup refuse to run.
- TLS private keys on disk are mode `0600` in the data volume. The API returns subject, issuer, dates and SAN only.
- Login tokens for HTTP and the chat socket are the Meteor resume token, hashed with `Accounts._hashLoginToken` before lookup.
- This is not a claim of OWASP ASVS certification. The controls above are the ones implemented. WeKan's existing headers, 2FA and session timers still apply to the rest of the product. A strict Content-Security-Policy is not turned on by default because it would break Meteor's client bundle; the settings document can store a CSP string and it is not injected globally.

Cookies, CSRF and CORS for ordinary WeKan screens remain WeKan's. Enterprise HTTP downloads require a custom header, so a foreign site cannot attach the token with a simple form post.
