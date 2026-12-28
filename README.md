# CredVault — Task 3 Backend API

Node.js + Express + MongoDB backend for certificate requests, application tracking, certificate verification and admin actions.

## 1. Requirements
- Node.js (LTS)
- MongoDB running locally, or a MongoDB Atlas connection string
- VS Code and Postman (for testing)

## 2. Setup

```bash
npm install
```

Copy `.env.example` to a new file named `.env`. Update `MONGODB_URI` and `JWT_SECRET`. Set a private admin username/password. Do not upload `.env` to GitHub.

Start MongoDB locally, then run:

```bash
npm run dev
```

If PowerShell blocks `npm`, use `npm.cmd install` and `npm.cmd run dev`.

Server: `http://localhost:5000`

## 3. API endpoints

| # | Method | Endpoint | Access |
|---|---|---|---|
| 1 | POST | `/api/applications` | Public |
| 2 | GET | `/api/applications/track/:applicationId` | Public |
| 3 | GET | `/api/certificates/verify/:certificateId` | Public |
| 4 | POST | `/api/admin/login` | Public |
| 5 | GET | `/api/admin/applications` | Admin token |
| 6 | PATCH | `/api/admin/applications/:applicationId/approve` | Admin token |
| 7 | PATCH | `/api/admin/applications/:applicationId/reject` | Admin token |
| 8 | GET | `/api/admin/certificates` | Admin token |
| 9 | PATCH | `/api/admin/certificates/:certificateId/revoke` | Admin token |

## 4. Postman examples

### Request a certificate
`POST http://localhost:5000/api/applications`

```json
{
  "applicantName": "Aarav Kumar",
  "email": "aarav@example.com",
  "phone": "9876543210",
  "course": "B.Tech Information Technology",
  "institution": "Example Institute",
  "purpose": "Academic record"
}
```

Save the returned `applicationId` for tracking and admin approval.

### Track an application
`GET http://localhost:5000/api/applications/track/PASTE_APPLICATION_ID`

### Verify a certificate
`GET http://localhost:5000/api/certificates/verify/PASTE_CERTIFICATE_ID`

### Admin login
`POST http://localhost:5000/api/admin/login`

```json
{ "username": "admin", "password": "YOUR_ADMIN_PASSWORD_FROM_ENV" }
```

Copy the returned token. For every admin endpoint, add this Postman header:

`Authorization: Bearer YOUR_TOKEN`

### List applications / certificates
- `GET http://localhost:5000/api/admin/applications`
- `GET http://localhost:5000/api/admin/certificates`

### Approve / reject / revoke
- `PATCH http://localhost:5000/api/admin/applications/PASTE_APPLICATION_ID/approve`
- `PATCH http://localhost:5000/api/admin/applications/PASTE_APPLICATION_ID/reject` with JSON `{ "reason": "Missing required information" }`
- `PATCH http://localhost:5000/api/admin/certificates/PASTE_CERTIFICATE_ID/revoke` with JSON `{ "reason": "Issued in error" }`

Approval creates a certificate and returns its `certificateId`. Use that ID in the public verification endpoint.

## 5. Important notes
- This project is a working starter implementation of the nine listed APIs. Match field names and response formats to your complete assignment specification if it contains additional requirements.
- Use sample/test data only. Change the default admin password and JWT secret before deployment.
- For production, add rate limiting, stricter input validation, audit logs and HTTPS.
