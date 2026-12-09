# Grasshoppers rank API

This local development gateway keeps the Redis password out of the React Native bundle. It reads the existing Kotlin `ranked_leaderboard_v2` sorted set and player hashes, and adds Elo result submission and friend request endpoints. The client refreshes leaderboards and friend requests every 15 seconds.

1. `npm install` in `server/`.
2. Populate ignored `server/.env.local` from `.env.example`. The development importer can read the old Kotlin Redis settings: `node scripts/import-kotlin-redis-config.cjs <path-to-RedisLeaderboardClient.kt>` from the app root.
3. `npm run api` from the app root.
4. Set ignored app `.env.local` with `EXPO_PUBLIC_RANK_API_URL` and `EXPO_PUBLIC_RANK_API_TOKEN` matching the gateway's token; restart Expo.

The current gateway binds to `127.0.0.1`. An Android emulator can reach the host at `10.0.2.2`; a physical phone needs a reachable HTTPS endpoint. The development token is bundled in the app and is **not** an account identity. Production ranked writes and friend requests require server-side account authentication and match verification. The current service is for development and local testing.

MongoCloudService in the Kotlin project is an in-process store; it does not provide a network MongoDB API for this client. This gateway stores friend requests and links in Redis instead.

## Storefront content

`GET /api/content` is a public, read-only JSON feed. It starts with `content.json` and then reads the current value from Redis key `gh:live:content:v1`. Your Next.js server can update offers and the Facebook share reward with `PUT /api/content`, sending the **server-only** `X-Content-Admin-Token` header. Keep `CONTENT_ADMIN_TOKEN` in the Next.js server environment, never in `EXPO_PUBLIC_*` or the React Native bundle. The JSON body follows `content.json`: offer titles, image URLs, price labels, product IDs and share reward character/text can be changed remotely.

Price labels and product IDs are storefront configuration; purchases remain disabled until App Store / Google Play billing is connected. The Facebook reward remains a preview until a Facebook share verification flow is connected. A share sheet opening is not proof of a Facebook post.
