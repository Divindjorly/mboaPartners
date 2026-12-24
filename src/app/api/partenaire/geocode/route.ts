import { NextResponse, type NextRequest } from "next/server";
import { partnerGateway } from "#/api/partner";
import { DEFAULT_LOCALE, isLocale } from "#/i18n/config";
import { isApiError } from "#/utils/ApiError";
import { resolveClientIp } from "#/utils/clientIp";

export async function GET(request: NextRequest) {
  const address = request.nextUrl.searchParams.get("address")?.trim() ?? "";
  const city = request.nextUrl.searchParams.get("city")?.trim() || undefined;
  const rawCountry = request.nextUrl.searchParams.get("countryCode")?.trim().toUpperCase();
  const countryCode = rawCountry === "CG" || rawCountry === "CM" ? rawCountry : undefined;

  if (!address) {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR" } }, { status: 400 });
  }

  const acceptLang = request.headers.get("accept-language")?.slice(0, 2).toLowerCase();
  const locale = acceptLang && isLocale(acceptLang) ? acceptLang : DEFAULT_LOCALE;

  try {
    const result = await partnerGateway.geocodeAddress(
      {
        requestId: request.headers.get("x-request-id") ?? crypto.randomUUID(),
        clientIp: resolveClientIp(request.headers),
        locale,
        userAgent: request.headers.get("user-agent") ?? undefined,
      },
      { address, city, countryCode },
    );
    return NextResponse.json(result);
  } catch (err) {
    if (isApiError(err)) {
      return NextResponse.json({ error: { code: err.code } }, { status: err.statusCode });
    }
    return NextResponse.json({ error: { code: "UPSTREAM_ERROR" } }, { status: 502 });
  }
}
