# Checkout runbook

Owner: Dana (checkout). Escalation: Sam (payments), Ravi (orders database).

## Checkout errors are high

1. Check the `CheckoutErrors` alarm and the last deploy in Amplify.
2. If errors started within 30 minutes of a deploy, roll back (below).
3. If the payments provider status page shows an incident, post in #incidents and wait.

## Checkout is slow

1. Check `CheckoutLatencyP95`. Above 2 seconds for 5 minutes pages on-call.
2. Look for a slow database query in the logs.

## Roll back

Redeploy the previous successful build from the Amplify console. Database migrations
in `migrations/` each have a matching `down` file; run it before redeploying.
