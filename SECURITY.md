# Security policy

## Supported versions

Security fixes are released for the latest minor version of the current major release.

| Version | Supported |
| ------- | --------- |
| 3.x     | Yes       |
| < 3.0   | No        |

## Reporting a vulnerability

Please do not report security problems in public issues or pull requests.

Report them privately through GitHub instead: open the repository's **Security** tab and choose **Report a vulnerability** ([direct link](https://github.com/parsajiravand/helping-js/security/advisories/new)). Include:

- the affected function or pattern and the version you use,
- an input that shows the problem (for slow regular expressions: the input length and how long matching takes),
- what an attacker could achieve.

We aim to acknowledge reports within a week, agree on a fix and a disclosure date with you, and credit you in the advisory unless you prefer otherwise.

## Regular expressions and untrusted input

No exported pattern can backtrack exponentially, and CI tests every pattern against adversarial input. A slow-matching report is in scope if a pattern takes noticeably more than linear time on input shorter than about 10,000 characters.

Known and documented: the unanchored search helpers `RX_HTML_TAG` (and its deprecated aliases), `RX_HTML_TAGS` and the `RX_JSON_*` finders can take quadratic time on very long text. Limit the input length before using them on user-supplied data.
