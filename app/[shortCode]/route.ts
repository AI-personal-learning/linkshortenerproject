import { NextResponse } from "next/server";
import { getLinkByShortCode } from "@/data/links";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ shortCode: string }> },
) {
  const { shortCode } = await params;
  const link = await getLinkByShortCode(shortCode);

  if (!link) {
    return new NextResponse("Link not found", { status: 404 });
  }

  let destination: URL;
  try {
    destination = new URL(link.originalUrl);
  } catch {
    return new NextResponse("Link not found", { status: 404 });
  }

  // Only ever redirect to web URLs (never javascript:, data:, etc.)
  if (destination.protocol !== "http:" && destination.protocol !== "https:") {
    return new NextResponse("Link not found", { status: 404 });
  }

  // Never redirect to URLs with embedded credentials (phishing vector such as
  // https://trusted.com@evil.com); covers rows stored before validation existed
  if (destination.username !== "" || destination.password !== "") {
    return new NextResponse("Link not found", { status: 404 });
  }

  // 307 keeps browsers from caching the redirect permanently
  return NextResponse.redirect(destination, 307);
}
