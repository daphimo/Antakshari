# Cart continuity and recovery

## Cart persistence

The theme does not copy an ordinary guest cart between separate devices. Shopify documents cart sync through Shop when the shopper has a Shop account and either signs in with Shop, signs into a new customer account using the same email as Shop, or is recognized through a previous Shop sign-in. Legacy customer accounts don't support the matching-email route. Cart sync is not a general guest-cart merge: customers without a Shop account can't sync, and two existing carts aren't combined. Do not advertise cross-device continuity outside those Shopify-supported cases.

## Cart prompt

The cart page has an optional WhatsApp recovery prompt. Set **WhatsApp cart recovery number** in the main cart section to the business number with country code and digits only. The shopper chooses to open WhatsApp and send the cart details; the theme does not send a WhatsApp message or collect a shopper's number.

## Scheduled recovery

Scheduled email, SMS, or WhatsApp messages are not sent by storefront Liquid or browser JavaScript. Configure a Shopify Messaging abandoned cart or abandoned checkout automation, or a consent-aware provider integration. Shopify's Messaging automation can support abandoned cart and checkout recovery over available channels; WhatsApp/SMS require channel setup. Select a 15–60 minute wait in the automation and confirm it suppresses sends after a completed order. Send marketing messages only to eligible, consented recipients. Avoid running overlapping Shopify and third-party recovery flows that send duplicates.
