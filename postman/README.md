# Node Express Auth API Postman

1. Import `Node-Express-Auth-API.postman_collection.json`.
2. Import and select `Node-Express-Auth-API.postman_environment.json`.
3. Start MongoDB and the backend with `npm run dev`.
4. Confirm `baseUrl` matches the backend. The default is `http://localhost:5000/api`.
5. Run Register User, then Login User. The access token and user ID are stored automatically.
6. Postman stores the HttpOnly `refreshToken` cookie in its cookie jar. Refresh and logout send `{}` and use that cookie automatically.
7. Run protected profile requests, Refresh Access Token, then Logout User.
8. When email features are enabled, copy the opaque token from the emailed frontend link into `verificationToken` or `resetToken`.
9. Create an admin outside public registration, set `adminEmail` and `adminPassword`, then run Login as Admin before List All Users.
10. Select local files for upload requests. Valid images must be JPEG, PNG, or WebP and no larger than `MAX_PROFILE_IMAGE_BYTES` (2 MiB by default).

Registration is strict and cannot assign a role. The public API never returns a refresh token in JSON. `refreshToken`, `revokedRefreshToken`, and `expiredRefreshToken` exist only for testing the implemented request-body fallback or manually captured negative cases; the normal flow uses the cookie jar.