# Security Policy

Thanks for helping keep **Frame** and its users safe.

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `v1.0.x` (latest) | Yes |
| Older commits | No |

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues.

Instead, report them privately using GitHub's **Private Vulnerability Reporting** feature:

1. Go to the **Security** tab of this repository.
2. Click **Report a vulnerability**.
3. Include as much detail as possible (steps to reproduce, affected endpoint/component, impact, and any proof-of-concept).

You can expect an initial response within a few days. Once verified, a fix will be prepared in a private branch and released as a patch update.

## Security Practices in Frame

- Passwords hashed with `bcrypt`.
- Short-lived JWT access tokens + rotating refresh sessions in `httpOnly` cookies.
- Request rate limiting (`express-rate-limit`) and secure headers (`helmet`).
- Strict `Origin` allowlist checks on unsafe HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`).
- Automated scanning via **CodeQL**, **Dependabot**, and **Secret Scanning**.
