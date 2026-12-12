import connectDB from "@/config/db";
import { requireRole } from "@/lib/accessControl";
import CustomerBlock from "@/models/CustomerBlock";
import DeliveryBooking from "@/models/DeliveryBooking";
import { normalizeCustomerPhone } from "@/lib/customerIdentity";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  const access = await requireRole("admin");
  if (!access.authorized) return access.response;

  try {
    const database = await connectDB();
    const customers = await DeliveryBooking.aggregate([
      {
        $match: {
          "sender.phone": { $type: "string", $ne: "" },
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$sender.phone",
          name: { $first: "$sender.name" },
          phone: { $first: "$sender.phone" },
          deliveryCount: { $sum: 1 },
          completedDeliveries: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
          totalDeliveryFees: { $sum: "$quote.amount" },
          paidNow: {
            $sum: {
              $cond: [
                { $eq: ["$payment.status", "paid"] },
                "$quote.amount",
                0,
              ],
            },
          },
          awaitingCheckout: {
            $sum: {
              $cond: [
                { $eq: ["$payment.status", "pending"] },
                "$quote.amount",
                0,
              ],
            },
          },
          podOutstanding: {
            $sum: {
              $cond: [
                { $eq: ["$payment.status", "due_on_delivery"] },
                "$quote.amount",
                0,
              ],
            },
          },
          lastOrderAt: { $first: "$createdAt" },
          lastOrderReference: { $first: "$reference" },
          createdAt: { $last: "$createdAt" },
        },
      },
      { $sort: { lastOrderAt: -1 } },
    ]);

    const registeredAccounts = await database.connection
      .collection("users")
      .find(
        { role: { $in: ["customer", "Customer", "CUSTOMER"] } },
        {
          projection: {
            name: 1,
            email: 1,
            phone: 1,
            role: 1,
            createdAt: 1,
            emailVerified: 1,
            isEmailVerified: 1,
          },
        }
      )
      .toArray();

    const blocks = await CustomerBlock.find()
      .select("phone")
      .lean();
    const blockedPhones = new Set(blocks.map((block) => block.phone));
    const bookingCustomersByPhone = new Map(
      customers.map((customer) => [
        normalizeCustomerPhone(customer.phone),
        customer,
      ])
    );

    const customersWithStatus = registeredAccounts.map((account) => {
      const phone = typeof account.phone === "string" ? account.phone.trim() : "";
      const normalizedPhone = normalizeCustomerPhone(phone);
      const bookingCustomer = normalizedPhone
        ? bookingCustomersByPhone.get(normalizedPhone)
        : null;

      return {
        ...(bookingCustomer || {
          deliveryCount: 0,
          completedDeliveries: 0,
          totalDeliveryFees: 0,
          paidNow: 0,
          awaitingCheckout: 0,
          podOutstanding: 0,
          lastOrderAt: null,
          lastOrderReference: "",
        }),
        accountId: String(account._id),
        name: account.name || bookingCustomer?.name || "",
        email: typeof account.email === "string" ? account.email : "",
        phone: phone || bookingCustomer?.phone || "",
        emailVerified:
          typeof account.emailVerified === "boolean"
            ? account.emailVerified
            : typeof account.isEmailVerified === "boolean"
              ? account.isEmailVerified
              : null,
        registered: true,
        createdAt: account.createdAt || bookingCustomer?.createdAt || null,
        blocked:
          Boolean(phone) &&
          blockedPhones.has(normalizeCustomerPhone(phone)),
      };
    }).sort((left, right) => {
      const leftDate = new Date(left.lastOrderAt || left.createdAt || 0).getTime();
      const rightDate = new Date(right.lastOrderAt || right.createdAt || 0).getTime();
      return rightDate - leftDate;
    });

    return NextResponse.json({ success: true, customers: customersWithStatus });
  } catch (error) {
    console.error("Could not load back-office customers:", error);
    return NextResponse.json(
      { success: false, message: "Customer records are temporarily unavailable." },
      { status: 500 }
    );
  }
}
