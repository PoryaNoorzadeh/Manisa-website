# Organization email and SMS

## Webmail

The primary administrator opens **ایمیل سازمانی** in the management panel at `/admin/email` and saves the stable sign-in URL from the organization's existing mail provider. The management page opens the provider workspace in a new tab. Mailbox authentication and message handling are performed by that provider.

For cPanel hosting, use the HTTPS Webmail URL shown under **Email Accounts → Check Email**. cPanel includes Roundcube. Copy the stable login address before the mailbox session starts. For Google Workspace or Microsoft 365, use the organization's Gmail or Outlook Web sign-in URL. The app accepts HTTPS URLs without embedded credentials, query strings, fragments, or cPanel session paths.

- [cPanel Webmail and Roundcube](https://docs.cpanel.net/webmail/the-webmail-interface/)

## SMS.ir Verify

SMS.ir was selected for its Iranian verification templates and a documented Sandbox with the built-in template ID `123456` and parameter `CODE`. Start in Sandbox and use the provider's approved production template when ready.

Set these on the operator's server environment:

| Setting | Purpose |
| --- | --- |
| `MANISA_SMSIR_SANDBOX_KEY` | SMS.ir Sandbox API key, created under **برنامه‌نویسان → لیست کلیدهای API**. |
| `MANISA_SMSIR_API_KEY` | Live SMS.ir API key, stored as a server secret. |
| `MANISA_SMSIR_TEMPLATE_ID` | ID of the approved live Verify template. |
| `MANISA_SMSIR_CODE_PARAMETER` | Exact parameter name in the approved template, default `CODE`. |
| `MANISA_SMS_TEST_RECIPIENT` | An Iranian mobile number whose owner agreed to receive a test. |

Suggested live template text:

```text
کد ورود به مانیسا: #CODE#
```

From `lovable/`, run `npm run operator -- check-sms` to validate the local configuration without making an API request. Run `npm run operator -- test-sms` with a Sandbox key to test the provider's simulated response. With the approved template and the recipient's authorization, add `--live` for one chargeable test request. The command reports the provider message ID when accepted. Confirm actual delivery on that handset before enabling customer sign-in.

The SMS adapter is server-side. Customer sessions, issuing and validating login challenges, expiry and rate limiting remain part of the customer sign-in milestone.

- [Official SMS.ir Verify REST and Sandbox documentation](https://sms.ir/rest-api/)
- [Kavenegar Verify service](https://kavenegar.com/sms/verification)
