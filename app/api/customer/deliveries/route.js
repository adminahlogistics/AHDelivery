import connectDB from "@/config/db";
import { getCustomerSession } from "@/lib/customerSession";
import DeliveryBooking from "@/models/DeliveryBooking";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const PAGE_SIZE = 10;
const DELIVERY_STATUSES = [
  "quote_requested",
  "pending_payment",
  "paid",
  "pending",
  "assigned",
  "in_progress",
  "in_transit",
  "at_hub",
  "completed",
  "cancelled",
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
  const user = await getCustomerSession();
  if (!user) {
    return NextResponse.json(
      { success: false, message: "Sign in to view your delivery history." },
      { status: 401 }
    );
  }

  const searchParams = new URL(request.url).searchParams;
  const page = Number.parseInt(searchParams.get("page") || "1", 10);
  const search = (searchParams.get("search") || "").trim().slice(0, 80);
  const status = searchParams.get("status") || "";

  if (!Number.isInteger(page) || page < 1) {
    return NextResponse.json(
      { success: false, message: "Choose a valid history page." },
      { status: 400 }
    );
  }
  if (status && !DELIVERY_STATUSES.includes(status)) {
    return NextResponse.json(
      { success: false, message: "Choose a valid delivery status." },
      { status: 400 }
    );
  }

  const filter = { userId: user.id };
  if (status) filter.status = status;
  if (search) {
    const expression = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { reference: expression },
      { batchReference: expression },
      { "recipient.name": expression },
      { "recipient.phone": expression },
      { "pickup.address": expression },
      { "delivery.address": expression },
    ];
  }

  try {
    await connectDB();
    const [total, deliveries] = await Promise.all([
      DeliveryBooking.countDocuments(filter),
      DeliveryBooking.find(filter)
        .select(
          "reference batchReference direction pickup.address delivery.address recipient.name recipient.phone quote.amount quote.currency payment.responsibility payment.status status createdAt"
        )
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
    ]);

    return NextResponse.json({
      success: true,
      deliveries,
      page,
      pageSize: PAGE_SIZE,
      total,
      totalPages: Math.ceil(total / PAGE_SIZE),
    });
  } catch (error) {
    console.error("Could not load customer delivery history:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Your delivery history is temporarily unavailable. Please try again.",
      },
      { status: 500 }
    );
  }
}
