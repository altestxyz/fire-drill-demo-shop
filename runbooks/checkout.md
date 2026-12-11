# Checkout runbook

Owner: Dana (checkout). Escalation: Sam (payments), Ravi (orders database).

## Checkout errors are high

1. Check the `CheckoutErrors` alarm and the last deploy in Amplify.
2. If errors started within 30 minutes of a deploy, roll back (below).
3. If the payments provider status page shows an incident, post in #incidents and wait.

## Checkout is slow

1. Check `CheckoutLatencyP95`. Above 2 seconds for 5 minutes pages on-call.
2. Look for a slow database query in the logs.

## Refunds are failing

Signs: the `fire-drill-refund-errors` alarm (3 or more failed refunds in a minute), customers
or support reporting "refund failed", or `"msg":"refund"` errors in the logs.

1. Check whether checkout itself is healthy (`CheckoutErrors`). If it is, this is refunds only.
2. Pause refunds without a redeploy: set `REFUNDS_ENABLED=false` and restart. Refund requests then
   get a clear 503 ("Refunds are paused") and nothing is half-applied; checkout keeps working.
3. Tell support in #incidents that refunds are paused and will be retried.
4. If errors started within 30 minutes of the 4.2 deploy, roll back (below). The refunds
   migration (`0007`) has a down file, but **only run it if no refunds were recorded**,
   because it drops the refunds table.
5. Owner: Dana (checkout). Escalate to Sam (payments) if the payments provider is involved.

## Roll back

Redeploy the previous successful build from the Amplify console. Database migrations
in `migrations/` each have a matching `down` file; run it before redeploying.
