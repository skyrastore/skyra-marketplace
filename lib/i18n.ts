// ═══════════════════════════════════════════════════════════
// Skyra copy dictionary — English-only (ID → EN swap 2026-11-30).
// Key names kept in their namespaces (nav, sec, detail, status, …)
// so the structure still documents where each string shows.
// translate() keeps its (key, lang?) shape so the handful of
// callers that still destructure `lang` from useI18n() don't break.
// ═══════════════════════════════════════════════════════════

export type Lang = "en";

const T: Record<string, string> = {
  // ─── Nav ───
  "nav.home": "Home",
  "nav.track": "Track Order",
  "nav.login": "LOG IN",
  "nav.back_home": "← Home",
  "nav.vouchers": "Coupons / Vouchers",
  "nav.balance": "Balance",

  // ─── Carousel ───
  "carousel.belanja": "Shop Now",

  // ─── Section Headers ───
  "sec.special_offer": "Special Offer",
  "sec.handled_by_skyra": "Handled by Skyra",
  "sec.joki_skyra": "Service",
  "sec.personal_service": "Personal Service",
  "sec.all_mobile": "All Mobile Games",
  "sec.voucher_pc": "Vouchers & PC Games",
  "sec.pc_games": "PC Games",
  "sec.ingame_voucher": "In-Game Vouchers",
  "sec.platform_voucher": "Platform & Wallet",
  "sec.app_voucher": "Apps & Streaming",
  "sec.game_count": "games",

  // ─── Features Grid ───
  "feat.instant.t": "Instant Delivery",
  "feat.instant.d": "Auto-processed in under 5 minutes",
  "feat.cheap.t": "Lowest Prices",
  "feat.cheap.d": "Multi-supplier price match",
  "feat.refund.t": "100% Refund",
  "feat.refund.d": "Failed order = money back",
  "feat.rating.t": "5.0/5 Rating",
  "feat.rating.d": "1,000+ happy customers",

  // ─── Categories ───
  "cat.all": "All",
  "cat.mobile": "Mobile Games",
  "cat.pc_games": "PC Games",
  "cat.service": "Service",
  "cat.voucher": "Vouchers",
  "cat.platform": "Platform & Wallet",
  "cat.apps": "Apps & Streaming",
  "cat.ppob": "Bills & Credits",
  "cat.joki": "Service",

  // ─── Game Card CTA ───
  "card.topup_now": "TOP UP NOW",
  "card.order_now": "ORDER NOW",
  "card.instant": "Instant",
  "card.external": "External",

  // ─── Search ───
  "search.placeholder": "Search games, vouchers, or services…",
  "search.empty": "No results. Try a different keyword?",
  "search.more": "more results — scroll down",

  // ─── Carousel fallback ───
  "slide.default_title": "Top Up Your Favorite Games",
  "slide.default_sub": "Instant, secure, best prices",

  // ─── Toast messages (game detail checkout) ───
  "toast.voucher_not_found_t": "Voucher code not found",
  "toast.voucher_not_found_d": "Double-check the code or it may have expired.",
  "toast.voucher_expired": "Voucher has expired",
  "toast.voucher_used_up": "Voucher is fully redeemed",
  "toast.voucher_pick_pack": "Select a package before applying a voucher",
  "toast.voucher_min_buy_t": "Minimum purchase for this voucher",
  "toast.voucher_applied_t": "Voucher applied!",
  "toast.order_create_fail_t": "Failed to create order",
  "toast.order_create_fail_d": "Please try again in a moment.",
  "toast.payment_not_ready_t": "Payment not ready",
  "toast.payment_not_ready_d": "Refresh the page and try again.",
  "toast.payment_success": "Payment successful!",
  "toast.payment_pending": "Payment pending — awaiting confirmation",
  "toast.payment_fail_t": "Payment failed",
  "toast.payment_fail_d": "Try again or use the WhatsApp fallback.",
  "toast.network_err_t": "Network error",
  "toast.network_err_d": "Check your connection and try again.",
  "toast.creating_order": "Creating order…",

  // ─── Validation ───
  "validate.pick_pack": "Select a package first",
  "validate.phone_required": "WhatsApp number required (min 9 digits)",
  "validate.field_required": "Please fill in",

  // ─── Form placeholders ───
  "ph.voucher": "Enter voucher code",
  "ph.notes": "Write a note for the admin…",
  "ph.phone": "08123456789",

  // ─── Track toasts ───
  "track.toast_empty": "Enter an order code first",
  "track.toast_bad_format_t": "Invalid code format",
  "track.toast_bad_format_d": "Example: SKY-20261125-A3F7B2",

  // ─── Game Detail ───
  "detail.step_input": "Enter Account Details",
  "detail.step_pack": "Select Package",
  "detail.step_phone": "WhatsApp Number",
  "detail.phone_hint": "Required. For order notifications and admin contact if anything is pending.",
  "detail.step_contact": "WhatsApp Number / Email",
  "detail.show_pass": "Show password",
  "detail.hide_pass": "Hide password",
  "contact.search_country": "Search country / code…",
  "contact.no_match": "No results",
  "a11y.clear": "Clear",
  "a11y.prev_slide": "Previous slide",
  "a11y.next_slide": "Next slide",
  "a11y.open_menu": "Open menu",
  "detail.contact_hint": "Required. We'll contact you via WhatsApp or Email if anything is pending.",
  "detail.qty": "Quantity",
  "detail.qty_hint": "Need more than one? Just adjust the quantity — admin processes them together.",
  "detail.voucher": "Voucher Code",
  "detail.optional": "optional",
  "detail.voucher_placeholder": "Enter voucher code",
  "detail.voucher_check": "APPLY",
  "detail.voucher_cancel": "✕ Cancel",
  "detail.voucher_save": "saved",
  "detail.notes": "Order Notes",
  "detail.notes_hint": "Example: process at night; don't change the password, etc.",
  "detail.notes_placeholder": "Write a note for the admin…",
  "detail.summary": "Order Summary",
  "detail.game": "Game",
  "detail.package": "Package",
  "detail.price": "Price",
  "detail.subtotal": "Subtotal",
  "detail.qty_label": "Qty",
  "detail.voucher_label": "Voucher",
  "detail.admin_fee": "Admin fee",
  "detail.total": "TOTAL",
  "detail.pay_now": "Pay Now",
  "detail.processing": "Processing…",
  "detail.wa_fallback": "Or order via WhatsApp",
  "detail.pay_tip": "Click Pay Now → choose QRIS / E-Wallet / Bank Transfer / Card. Processed automatically after payment.",

  // ─── Hero Badges ───
  "badge.distributor": "Secure Guarantee",
  "badge.instant": "Instant Top-Up",
  "badge.manual": "Process 0–120 Minutes",
  "badge.scheduled_72h": "Scheduled ±72h Delivery",
  "badge.secure": "Secure Payment",

  // ─── Sky Gift ───
  "gift.schedule_notice": "Gift delivered ±72 hours after the friend request is accepted — this is Sky's own friendship-bracket rule, not our processing time.",

  // ─── Form: empty / no-input-needed notice ───
  "detail.no_fields_notice": "No account details needed. Pick your package below, pay, and the seller will send your account via WhatsApp right after payment is confirmed.",

  // ─── Status Page ───
  "status.loading": "Loading…",
  "status.not_found_title": "Order not found",
  "status.not_found_desc": "This order code isn't registered or has been removed.",
  "status.detail": "Order Details",
  "status.code": "Order Code",
  "status.method": "Method",
  "status.wa_number": "WhatsApp Number",
  "status.diskon": "Discount",
  "status.contact_admin": "Contact Admin via WhatsApp",
  "status.back_home": "Back to Home",
  "status.autorefresh": "Status auto-refreshes every 5 seconds…",
  "status.retry_tip": "Haven't paid yet? Close this tab and retry the order from the game page.",
  "status.label.pending_payment": "Awaiting Payment",
  "status.label.paid": "Payment Received",
  "status.label.fulfilling": "Processing",
  "status.label.done": "Completed",
  "status.label.failed": "Failed",
  "status.label.expired": "Expired",
  "status.label.cancelled": "Cancelled",
  "status.label.refunded": "Refunded",
  "status.desc.pending_payment": "Please complete the payment so we can process your order.",
  "status.desc.paid": "Payment received! The order is being processed automatically…",
  "status.desc.fulfilling": "Diamonds / items are being delivered to your account…",
  "status.desc.done": "Order complete! Check your game account — items have arrived.",
  "status.desc.failed": "The order failed to process. Contact the admin for a refund or retry.",
  "status.desc.expired": "Payment window has expired. Please create a new order.",
  "status.desc.cancelled": "Order cancelled.",
  "status.desc.refunded": "Order refunded. If the refund went to your wallet, the balance is already updated; if sent manually, check your WhatsApp for the transfer.",

  // ─── Track Page ───
  "track.title": "Track Order",
  "track.subtitle": "Enter your order code below to see real-time status.",
  "track.label": "Order Code",
  "track.valid": "✓ Valid format — click Check Status",
  "track.format_hint": "Format: SKY-YYYYMMDD-XXXXXX (from your WhatsApp or email confirmation)",
  "track.submit": "Check Order Status",
  "track.opening": "Opening…",
  "track.help_title": "Forgot your order code?",
  "track.help_desc": "Check the WhatsApp chat from the admin — the order code is sent after payment. Or contact admin via WhatsApp (green button in the bottom-right corner).",

  // ─── Category Pills (game detail) ───
  "pack.topup": "Top Up",
  "pack.weekly": "Weekly Pass",
  "pack.monthly": "Monthly Pass",
  "pack.twilight": "Twilight Pass",
  "pack.starlight": "Starlight",
  "pack.season": "Season Pass",
  "pack.member": "Membership",
  "pack.bundle": "Bundle",
  "pack.paket": "Package",
  "pack.first": "First Recharge",
  "pack.gamg": "GAMG",

  // ─── Footer ───
  "foot.desc": "Indonesia's cheapest and most trusted game top-up store — Mobile Legends, Sky, Free Fire, PUBG, Valorant and more. Instant, secure, 24/7, pay via QRIS / Bank / E-Wallet.",
  "foot.col_service": "Services",
  "foot.col_help": "Help",
  "foot.col_about": "About",
  "foot.topup": "Game Top-Up",
  "foot.heart": "Heart Service",
  "foot.run": "Run Service",
  "foot.voucher": "Vouchers",
  "foot.cara_order": "How to Order",
  "foot.lacak": "Track Order",
  "foot.refund": "Refund Policy",
  "foot.faq": "FAQ",
  "foot.about": "About Us",
  "foot.blog": "Blog",
  "foot.tos": "Terms of Service",
  "foot.privacy": "Privacy",
  "foot.copy": "© 2026 Skyra Store · All rights reserved",

  // ─── CS Button ───
  "cs.title": "Contact Admin",
  "cs.hours": "24/7 · Response under 5 minutes",
  "cs.body": "Have a question or need help? Chat with our admin on WhatsApp!",
  "cs.start": "Start Chat",
  "cs.preset": "I need help with…",

  // ─── Splash ───
  "splash.title": "SKYRA STORE",
  "splash.returning": "Happy shopping",
  "splash.new": "Welcome, gamer",
};

// lang param kept for signature compatibility (useI18n still
// returns a `lang` value) but has no behavioural effect.
export function translate(key: string, _lang?: Lang): string {
  return T[key] ?? key;
}
