# CyberGuard Platform: API Integration Guide

This guide provides technical specifications for integrating CyberGuard's security analysis engine into your custom workflows, CI/CD pipelines, and internal tools.

## 🔑 Authentication

All requests to the CyberGuard API must include your unique **API Key** in the request headers. You can generate and rotate your keys in the [API Dashboard](https://cyber-guard-nine.vercel.app/dashboard).

### Header Specification
```http
x-api-key: YOUR_CYBERGUARD_API_KEY
Content-Type: application/json
```

---

## 🚀 REST API Reference

The primary endpoint for on-demand security analysis of code snippets.

### Analyze Code Snippet
**Endpoint:** `POST /api/v1/analyze`

#### Payload Schema (JSON)
| Field | Type | Description |
| :--- | :--- | :--- |
| `language` | `string` | The programming language (e.g., `js`, `python`, `go`). |
| `code` | `string` | The raw source code string to be analyzed. |

#### Example Request (Shell)
```bash
curl -X POST https://cyberguard-api.vercel.app/api/v1/analyze \
  -H "x-api-key: cgp_live_8kjs9..." \
  -H "Content-Type: application/json" \
  -d '{
    "language": "javascript",
    "code": "const secret = \"sk_live_51Habc...\";"
  }'
```

---

## ️ Tiers & Rate Limits

Your API Key's capabilities depend on your [Clearance Level](https://cyber-guard-nine.vercel.app/pricing).

| Tier | Status | API Access | Rate Limit | Features |
| :--- | :--- | :--- | :--- | :--- |
| **RECRUIT** | Free | ❌ Disabled | N/A | Dashboard Scans Only |
| **OPERATIVE** | Pro | ✅ Enabled | 500 req/mo | Standard AI Analysis |
| **COMMANDER** | Enterprise | ✅ Enabled | Unlimited | Dedicated GPU Inference |

---

## ✅ Verification Checklist

1. **Verify Connectivity:** Run the `curl` example above. A `200 OK` response confirms your key is active.
2. **Check Usage:** Monitor your monthly call volume in the Dashboard's **API Tab**.
3. **Report Issues:** If you encounter unexpected `403 Forbidden` errors, verify your [Subscription Status](https://cyber-guard-nine.vercel.app/dashboard).
