// ═══════════════════════════════════════════════════════════
// GET /api/gateway
// Public — tells the game-page picker which payment gateway is live
// (Settings.active_payment_gateway) and the enabled channels for it.
// The client renders whatever comes back; it does not import the
// catalogue libs directly so the server stays authoritative.
// Response: { gateway: "doku" | "ipaymu", channels: ChannelDto[] }
// ═══════════════════════════════════════════════════════════

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { activeChannels as activeDokuChannels } from "@/lib/doku-channels";
import { activeIpaymuChannels } from "@/lib/ipaymu-channels";

export const runtime = "edge";

type ChannelDto = {
  id: string;
  label: string;
  icon: string;
  category: "qris" | "ewallet" | "va" | "retail";
  feeType: "flat" | "pct";
  feeValue: number;
  minAmount?: number;
};

export async function GET() {
  const { data } = await supabaseAdmin
    .from("settings")
    .select("value")
    .eq("key", "active_payment_gateway")
    .maybeSingle();

  const gateway = ((data?.value || "").trim().toLowerCase() === "ipaymu")
    ? "ipaymu"
    : "doku";

  const channels: ChannelDto[] = gateway === "ipaymu"
    ? activeIpaymuChannels().map((c) => ({
        id: c.id,
        label: c.label,
        icon: c.icon,
        // iPaymu categories collapse into the same picker buckets as DOKU;
        // the game page groups by this value so the headers read the same.
        category: c.category,
        feeType: c.feeType,
        feeValue: c.feeValue,
        minAmount: c.minAmount,
      }))
    : activeDokuChannels().map((c) => ({
        id: c.id,
        label: c.label,
        icon: c.icon,
        category: c.category,
        feeType: c.feeType,
        feeValue: c.feeValue,
        minAmount: c.minAmount,
      }));

  return NextResponse.json({ gateway, channels });
}
