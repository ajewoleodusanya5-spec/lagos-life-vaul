# LAGOS LIFE VAULT — Netlify setup

This project includes a Netlify Functions backend and Netlify Blobs storage for membership records.

## Required Netlify environment variables

In Netlify: Site configuration → Environment variables, add:

- `ADMIN_USERNAME` — set to `admin` (or choose another username).
- `ADMIN_PASSWORD` — choose a long, unique password with at least 14 characters. Do not share it.
- `SESSION_SECRET` — a random secret with at least 32 characters. Generate one privately, for example with a password manager.

Make the variables available to Functions and then trigger a fresh deploy. Do not put these values in HTML, JavaScript, or this repository.

## Admin page

After deploying and setting the variables, visit `/admin/` on the live site and sign in. Generate a username, package and duration. The access key is displayed once; copy it and send it to the intended member. Only a SHA-256 hash is stored in Blobs.

## Member login

The existing `/api/login` endpoint now checks the username, hashed access key, active status and expiry date. Membership records are persisted using Netlify Blobs. Netlify Blobs must be enabled for the site/account.

## Important

This is a basic access-key membership manager. It does not process or verify payments. Confirm any payment independently before issuing a key. The existing background images are illustrative visuals, not proof of real transactions.
