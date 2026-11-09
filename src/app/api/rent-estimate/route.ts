// src/app/api/rent-estimate/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { findRentEstimate, RentDataPoint } from '@/lib/oman-rent-data';

interface RentEstimateRequest {
  governorate: string;      // Governorate code: MU, SH, ZU, DA, DH, BA, BU, WU, MA
  wilayat: string;          // Wilayat name (Arabic or English)
  neighborhood: string;     // Neighborhood/Area name
  propertyType: string;     // 'shop' | 'mall_unit' | 'kiosk' | 'shared'
  areaSqm: number;
  activityCategory: string; // 'CAFE', 'RESTAURANT', 'SALON', 'RETAIL', 'CLOUD_KITCHEN', 'GENERAL'
}

interface RentEstimateResponse {
  monthlyRent: number;
  rentPerSqm: number;
  p25: number;
  p75: number;
  sampleCount: number;
  confidence: 'high' | 'medium' | 'low';
  source: string;
  lastUpdated: string;
  governorate: string;
  wilayat: string;
  neighborhood: string;
  propertyType: string;
}

// مضاعفات النشاط التجاري
const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  CAFE: 1.0,
  RESTAURANT: 1.15,
  SALON: 0.9,
  RETAIL: 0.95,
  CLOUD_KITCHEN: 0.7,
  GENERAL: 1.0,
};

// خريطة المحافظات
const GOVERNORATE_NAMES: Record<string, string> = {
  MU: 'مسقط',
  SH: 'شمال/جنوب الباطنة',
  ZU: 'ظفار',
  DA: 'الداخلية',
  DH: 'الظاهرة',
  BA: 'البريمي',
  BU: 'مسندم',
  WU: 'جنوب الشرقية',
  MA: 'الوسطى',
};

export async function POST(request: NextRequest) {
  try {
    const body: RentEstimateRequest = await request.json();
    const { governorate, wilayat, neighborhood, propertyType, areaSqm, activityCategory } = body;

    // Validate required fields
    if (!governorate || !propertyType || !areaSqm || !activityCategory) {
      return NextResponse.json(
        { error: 'Missing required fields: governorate, propertyType, areaSqm, activityCategory' },
        { status: 400 }
      );
    }

    // Find matching rent estimate from real data
    const propType = propertyType as RentDataPoint['propertyType'];
    const estimate = findRentEstimate(governorate, neighborhood || wilayat, propType);

    if (!estimate) {
      return NextResponse.json(
        { error: `No rent data found for governorate: ${governorate}` },
        { status: 404 }
      );
    }

    // Apply activity multiplier
    const activityMult = ACTIVITY_MULTIPLIERS[activityCategory] || 1.0;
    const rentPerSqm = Math.round(estimate.avgRentPerSqm * activityMult);
    const monthlyRent = Math.round(rentPerSqm * areaSqm);
    const p25 = Math.round(monthlyRent * 0.8);
    const p75 = Math.round(monthlyRent * 1.25);

    // Determine confidence from data
    const confidence = estimate.confidence;

    const response: RentEstimateResponse = {
      monthlyRent,
      rentPerSqm,
      p25,
      p75,
      sampleCount: estimate.sampleCount,
      confidence,
      source: `دليل أسعار الإيجارات التجارية - ${estimate.governorateAr}، ${estimate.areaAr} (${estimate.sampleCount} عينة، ${estimate.confidence === 'high' ? 'ثقة عالية' : estimate.confidence === 'medium' ? 'ثقة متوسطة' : 'ثقة منخفضة'})`,
      lastUpdated: '2024-01-15',
      governorate: GOVERNORATE_NAMES[governorate] || governorate,
      wilayat: wilayat || 'غير محدد',
      neighborhood: neighborhood || estimate.areaAr,
      propertyType,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Rent estimate error:', error);
    return NextResponse.json(
      { error: 'Failed to calculate rent estimate' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const governorate = searchParams.get('governorate');
  const wilayat = searchParams.get('wilayat');
  const neighborhood = searchParams.get('neighborhood');
  const propertyType = searchParams.get('propertyType');
  const areaSqm = parseInt(searchParams.get('areaSqm') || '80');
  const activityCategory = searchParams.get('activityCategory') || 'CAFE';

  if (!governorate || !propertyType) {
    return NextResponse.json(
      { error: 'Missing required query parameters: governorate, propertyType' },
      { status: 400 }
    );
  }

  const mockRequest = new Request(request.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ governorate, wilayat, neighborhood, propertyType, areaSqm, activityCategory }),
  });

  return POST(mockRequest as any);
}