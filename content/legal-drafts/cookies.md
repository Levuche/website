---
version: 1.0
effective: YYYY-MM-DD
---

levuche.com and the Levuche app use cookies that they need to work, and, if you allow it, a few for analytics. There are no advertising cookies. Levuche pages that creators publish (yourname.levuche.page) set no cookies.

## Cookies the site needs

These are always on, because sign-in and checkout don't work without them.

| Name                                         | What it does                                                                         | How long it lasts                      |
| -------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------- |
| bb-session-id                                | Keeps you signed in after you sign in                                                | 30 days, or until you sign out         |
| bb_consent                                   | Remembers your answer to the cookie banner                                           | 395 days                               |
| bb_cid                                       | A random ID that files a record of your cookie answer, so we can show what you chose | 395 days                               |
| theme (stored in your browser)               | Remembers whether you chose light or dark mode                                       | Until you clear your browser's storage |
| bb_consent_recorded (stored in your browser) | Stops the same cookie answer being recorded twice                                    | Until you clear your browser's storage |

## Analytics cookies

On levuche.com and in the Levuche app, we use these to see which pages people use, where they came from and where they get stuck. Nothing is shared with advertisers.

| Name                     | Set by            | What it does                                                   | How long it lasts                    |
| ------------------------ | ----------------- | -------------------------------------------------------------- | ------------------------------------ |
| bb_vid                   | Buildbase         | A random visitor ID, so repeat visits count as one visitor     | 395 days                             |
| bb_sid                   | Buildbase         | A random visit ID, so pages viewed together count as one visit | 30 minutes, renewed while you browse |
| `_ga`                    | Google Analytics  | Tells one visitor from another                                 | Up to 2 years                        |
| `_ga_` followed by an ID | Google Analytics  | Keeps track of the current visit                               | Up to 2 years                        |
| `_clck`                  | Microsoft Clarity | A random visitor ID and your Clarity settings                  | Set by Microsoft, see below          |
| `_clsk`                  | Microsoft Clarity | Joins the pages of one visit into one recording                | Set by Microsoft, see below          |

**Microsoft Clarity** records how a page is used (clicks, scrolling and mouse movement) so we can see where people struggle. Text you type and the text on the page are masked before anything leaves your browser. [Review: true only with masking set to Strict in both Clarity projects' settings. Otherwise write "Text you type is masked" here and in the privacy policy.] Microsoft may also set its own cookies on its domains (such as MUID, CLID, ANONCHK, MR and SM) to recognise browsers across Microsoft's services. Microsoft doesn't publish how long each lasts. See Microsoft's [Clarity cookie list](https://learn.microsoft.com/clarity/setup-and-installation/clarity-cookies).

The first time you visit, a banner asks whether you allow analytics. If you're in the EEA, the UK or Switzerland, these cookies are set only after you say yes; until then a visit is counted without any ID or cookie, and Google Analytics may send a count that carries no cookie or ID. Elsewhere they may be set until you say no. Saying no deletes them. [Review: on dev.levuche.com, say no and check that the `_ga`, `_ga_` and `_clck` cookies are gone, and that the regional default under the client's consent settings covers Google Analytics and Clarity the same way as Buildbase's own cookies.]

You can change your answer at any time with **Cookie settings** at the bottom of every page.

## Live chat

If you press **Chat with us**, the Crisp chat window opens. Crisp sets cookies whose names start with crisp-client/, so the conversation carries on as you move between pages. They last 6 months and are renewed when you come back and open the chat. Nothing from Crisp loads, and no Crisp cookie is set, until you press the button. See [Crisp's cookie policy](https://help.crisp.chat/en/article/crisp-cookie-policy-1147xor/).

## Error reports and page counts

When something breaks in your browser on levuche.com or in the Levuche app, New Relic receives a report of the error and how long the page took to load, so we can fix it. Cloudflare counts page views and load times on levuche.com. Neither sets cookies or records sessions.

## Other services

**Sign-in.** The sign-in page is run by our sign-in provider, which sets the cookies it needs to sign you in safely.

**Checkout.** Payments run on Stripe, which sets its own cookies to process the payment and prevent fraud. Stripe's cookie policy covers those.

If you block cookies in your browser, sign-in and checkout won't work.

See the [privacy policy](/privacy) for how we use your data.
