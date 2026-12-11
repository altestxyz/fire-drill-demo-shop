# Fire Drill Demo Shop

A deliberately small checkout service (version 4.2 adds refunds) that
[Release Fire Drill](https://github.com/altestxyz/release-fire-drill) watches.
Its commits, test runs, CODEOWNERS file, runbook and migrations are the real
evidence behind the demo's findings.

For fire drills, a practice copy runs with `FAULT` set to one of
`REFUNDS_ERRORS`, `SLOW_CHECKOUT` or `BAD_CONFIG`. Production never sets it.

The runbook intentionally does not yet cover refunds: that gap is what the demo finds.

```bash
npm test
npm start   # http://localhost:3000
```

Note: the people named in the runbook and demo (Dana, Sam, Ravi, Priya, Marcus) are fictional.

MIT licence.
