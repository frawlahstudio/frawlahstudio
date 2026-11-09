// src/lib/oman-rent-data.ts
// بيانات إيجارات حقيقية من "دليل أسعار إيجار المحلات التجارية في محافظات سلطنة عُمان"
// المصدر: وزارة الإسكان والتخطيط العمراني / البلديات

export interface RentDataPoint {
  governorateCode: string;
  governorateAr: string;
  governorateEn: string;
  areaAr: string;
  areaEn: string;
  monthlyRentRange: string;      // "800 - 2,500+"
  rentPerSqmRange: string;       // "350 - 750"
  notes: string;
  // محسوب: متوسط الإيجار للمتر
  avgRentPerSqm: number;
  sampleCount: number;
  confidence: 'high' | 'medium' | 'low';
  propertyType: 'shop' | 'mall_unit' | 'kiosk' | 'shared';
}

function parseRange(range: string): { min: number; max: number; avg: number } {
  // Handles formats like "350 - 750", "800 - 2,500+", "90 - 180"
  const cleaned = range.replace(/,/g, '').replace(/\+/g, '');
  const parts = cleaned.split('-').map(p => parseInt(p.trim()) || 0);
  const min = parts[0] || 0;
  const max = parts[1] || min;
  return { min, max, avg: Math.round((min + max) / 2) };
}

// خريطة المحافظات: الكود المستخدم في قاعدة البيانات
const GOVERNORATE_MAP: Record<string, { code: string; ar: string; en: string }> = {
  'Muscat': { code: 'MU', ar: 'مسقط', en: 'Muscat' },
  'Dhofar': { code: 'ZU', ar: 'ظفار', en: 'Dhofar' },
  'North Al Batinah': { code: 'SH', ar: 'شمال الباطنة', en: 'North Al Batinah' },
  'South Al Batinah': { code: 'SH', ar: 'جنوب الباطنة', en: 'South Al Batinah' }, // نفس الكود، نضيف للولاية
  'Ad Dakhiliyah': { code: 'DA', ar: 'الداخلية', en: 'Ad Dakhiliyah' },
  'South Al Sharqiyah': { code: 'WU', ar: 'جنوب الشرقية', en: 'South Al Sharqiyah' },
  'North Al Sharqiyah': { code: 'SH', ar: 'شمال الشرقية', en: 'North Al Sharqiyah' },
  'Ad Dhahirah': { code: 'DH', ar: 'الظاهرة', en: 'Ad Dhahirah' },
  'Al Buraimi': { code: 'BA', ar: 'البريمي', en: 'Al Buraimi' },
  'Musandam': { code: 'BU', ar: 'مسندم', en: 'Musandam' },
  'Al Wusta': { code: 'MA', ar: 'الوسطى', en: 'Al Wusta' },
};

// بيانات الإيجارات المستخرجة من الدليل
// كل سطر في CSV يمثل منطقة/حي مع نطاق إيجار
export const OMAN_RENT_RAW_DATA: Omit<RentDataPoint, 'avgRentPerSqm' | 'sampleCount' | 'confidence' | 'propertyType'>[] = [
  // مسقط
  { governorateCode: 'MU', governorateAr: 'مسقط', governorateEn: 'Muscat', areaAr: 'الخوير / العذيبة / غلا / المطار', areaEn: 'Al Khuwair / Al Athaibah / Ghala / Airport', monthlyRentRange: '800 - 2,500+', rentPerSqmRange: '350 - 750', notes: 'مساحات 30-100 م²، محلات تجارية رئيسية، طلب عالي' },
  { governorateCode: 'MU', governorateAr: 'مسقط', governorateEn: 'Muscat', areaAr: 'السيب / بوشر / مطرح', areaEn: 'Seeb / Bawshar / Muttrah', monthlyRentRange: '450 - 1,200', rentPerSqmRange: '200 - 400', notes: 'مناطق تجارية، طلب متوسط' },

  // ظفار
  { governorateCode: 'ZU', governorateAr: 'ظفار', governorateEn: 'Dhofar', areaAr: 'صلالة (المركز / الحافة / النهضة)', areaEn: 'Salalah (Center / Al Hafah / Al Nahda)', monthlyRentRange: '350 - 900', rentPerSqmRange: '150 - 300', notes: 'محلات رئيسية، موسمية سياحية' },
  { governorateCode: 'ZU', governorateAr: 'ظفار', governorateEn: 'Dhofar', areaAr: 'طاقة / مرباط / باقي الولايات', areaEn: 'Taqah / Mirbat / Other Wilayats', monthlyRentRange: '150 - 300', rentPerSqmRange: '80 - 150', notes: 'مناطق تجارية ثانوية، طلب أقل' },

  // شمال الباطنة
  { governorateCode: 'SH', governorateAr: 'شمال الباطنة', governorateEn: 'North Al Batinah', areaAr: 'صحار (المركز / الصناعية / الفليج)', areaEn: 'Sohar (Center / Industrial / Al Falaj)', monthlyRentRange: '300 - 750', rentPerSqmRange: '120 - 250', notes: 'نشاط صناعي وتجاري قوي، ميناء صحار' },
  { governorateCode: 'SH', governorateAr: 'شمال الباطنة', governorateEn: 'North Al Batinah', areaAr: 'شناص / لوى / الخابورة', areaEn: 'Shinas / Liwa / Khabourah', monthlyRentRange: '200 - 450', rentPerSqmRange: '90 - 180', notes: 'ولايات ساحلية، طلب متوسط' },

  // جنوب الباطنة
  { governorateCode: 'SH', governorateAr: 'جنوب الباطنة', governorateEn: 'South Al Batinah', areaAr: 'الرستاق (المركز التجاري / الحي الصناعي)', areaEn: 'Rustaq (Commercial Center / Industrial Area)', monthlyRentRange: '250 - 600', rentPerSqmRange: '100 - 220', notes: 'سوق مركزي، طلب على المحلات' },
  { governorateCode: 'SH', governorateAr: 'جنوب الباطنة', governorateEn: 'South Al Batinah', areaAr: 'بركاء / نخل / العوابي', areaEn: 'Barka / Nakhal / Al Awabi', monthlyRentRange: '180 - 350', rentPerSqmRange: '80 - 150', notes: 'مناطق تجارية ثانوية' },

  // الداخلية
  { governorateCode: 'DA', governorateAr: 'الداخلية', governorateEn: 'Ad Dakhiliyah', areaAr: 'نزوى (المركز / السوق التجاري / الحي الصناعي)', areaEn: 'Nizwa (Center / Commercial Souq / Industrial)', monthlyRentRange: '250 - 650', rentPerSqmRange: '110 - 220', notes: 'سوق تجاري تاريخي، سياحة، طلب قوي' },
  { governorateCode: 'DA', governorateAr: 'الداخلية', governorateEn: 'Ad Dakhiliyah', areaAr: 'بهلاء / أدم / سمائل / الحمراء', areaEn: 'Bahla / Adam / Samail / Al Hamra', monthlyRentRange: '150 - 350', rentPerSqmRange: '70 - 150', notes: 'ولايات داخلية، طلب متوسط' },

  // جنوب الشرقية
  { governorateCode: 'WU', governorateAr: 'جنوب الشرقية', governorateEn: 'South Al Sharqiyah', areaAr: 'صور (المركز التجاري / الصناعية)', areaEn: 'Sur (Commercial Center / Industrial)', monthlyRentRange: '200 - 500', rentPerSqmRange: '90 - 200', notes: 'ميناء، صناعات، طلب تجاري' },
  { governorateCode: 'WU', governorateAr: 'جنوب الشرقية', governorateEn: 'South Al Sharqiyah', areaAr: 'جعلان بني بوعلي / جعلان بني بوحسن', areaEn: 'Jalan Bani Bu Ali / Jalan Bani Bu Hassan', monthlyRentRange: '150 - 350', rentPerSqmRange: '70 - 140', notes: 'مناطق تجارية ناشئة' },

  // شمال الشرقية
  { governorateCode: 'SH', governorateAr: 'شمال الشرقية', governorateEn: 'North Al Sharqiyah', areaAr: 'إبراء (المركز / السوق / الصناعية)', areaEn: 'Ibra (Center / Souq / Industrial)', monthlyRentRange: '180 - 450', rentPerSqmRange: '80 - 180', notes: 'مركز تجاري للولايات المحيطة' },
  { governorateCode: 'SH', governorateAr: 'شمال الشرقية', governorateEn: 'North Al Sharqiyah', areaAr: 'بدية / القابل / المضيبي', areaEn: 'Bidiya / Al Qabil / Al Mudhaibi', monthlyRentRange: '120 - 300', rentPerSqmRange: '60 - 130', notes: 'مناطق زراعية/بدوية، طلب أقل' },

  // الظاهرة
  { governorateCode: 'DH', governorateAr: 'الظاهرة', governorateEn: 'Ad Dhahirah', areaAr: 'عبري (المركز التجاري / الصناعية)', areaEn: 'Ibri (Commercial Center / Industrial)', monthlyRentRange: '200 - 480', rentPerSqmRange: '90 - 180', notes: 'منطقة حدودية، تجارة نشطة' },
  { governorateCode: 'DH', governorateAr: 'الظاهرة', governorateEn: 'Ad Dhahirah', areaAr: 'ينقل / ضنك', areaEn: 'Yanqul / Dhank', monthlyRentRange: '100 - 250', rentPerSqmRange: '50 - 120', notes: 'ولايات صغيرة، طلب محدود' },

  // البريمي
  { governorateCode: 'BA', governorateAr: 'البريمي', governorateEn: 'Al Buraimi', areaAr: 'البريمي (المركز / السوق الحر / الصناعية)', areaEn: 'Al Buraimi (Center / Free Market / Industrial)', monthlyRentRange: '180 - 400', rentPerSqmRange: '80 - 160', notes: 'منطقة تجارة حرة، حركة حدودية' },
  { governorateCode: 'BA', governorateAr: 'البريمي', governorateEn: 'Al Buraimi', areaAr: 'محضة / السنينة', areaEn: 'Mahdah / Al Sunaynah', monthlyRentRange: '90 - 200', rentPerSqmRange: '50 - 100', notes: 'قرى حدودية، طلب ضعيف' },

  // مسندم
  { governorateCode: 'BU', governorateAr: 'مسندم', governorateEn: 'Musandam', areaAr: 'خصب (المركز / السوق / السياحية)', areaEn: 'Khasab (Center / Souq / Touristic)', monthlyRentRange: '180 - 400', rentPerSqmRange: '90 - 180', notes: 'سياحة موسمية، طلب متقلب' },
  { governorateCode: 'BU', governorateAr: 'مسندم', governorateEn: 'Musandam', areaAr: 'بخا / مدحاء / ليما', areaEn: 'Bukha / Madha / Lima', monthlyRentRange: '120 - 280', rentPerSqmRange: '60 - 130', notes: 'مناطق نائية، طلب ضعيف' },

  // الوسطى
  { governorateCode: 'MA', governorateAr: 'الوسطى', governorateEn: 'Al Wusta', areaAr: 'الدقم (المنطقة الاقتصادية / الميناء)', areaEn: 'Duqm (Special Economic Zone / Port)', monthlyRentRange: '250 - 600', rentPerSqmRange: '120 - 280', notes: 'منطقة اقتصادية خاصة، طلب تجاري/صناعي عالي' },
  { governorateCode: 'MA', governorateAr: 'الوسطى', governorateEn: 'Al Wusta', areaAr: 'هيماء / محوت / الجازر', areaEn: 'Hayma / Mahout / Al Jazir', monthlyRentRange: '120 - 250', rentPerSqmRange: '60 - 120', notes: 'مناطق قليلة السكان، طلب محدود' },
];

// أنواع العقارات مع مضاعفات السعر
export const PROPERTY_TYPE_MULTIPLIERS: Record<string, number> = {
  'shop': 1.0,         // محل تجاري مستقل (الأساس)
  'mall_unit': 1.4,    // وحدة في مول (أعلى 40%)
  'kiosk': 2.0,        // كشك/قارورة (أعلى 100% للمتر)
  'shared': 0.7,       // مساحة مشتركة (أقل 30%)
};

// بناء بيانات الإيجار المحسوبة
export function buildRentEstimates(): RentDataPoint[] {
  return OMAN_RENT_RAW_DATA.flatMap(raw => {
    const { min, max, avg } = parseRange(raw.rentPerSqmRange);
    const baseAvg = avg;

    return Object.entries(PROPERTY_TYPE_MULTIPLIERS).map(([propType, multiplier]) => {
      const adjustedAvg = Math.round(baseAvg * multiplier);
      const adjustedMin = Math.round(raw.rentPerSqmRange.split('-')[0].replace(/,/g, '') * multiplier) || Math.round(adjustedAvg * 0.7);
      const adjustedMax = Math.round(raw.rentPerSqmRange.split('-')[1]?.replace(/,/g, '').replace('+', '') * multiplier) || Math.round(adjustedAvg * 1.5);

      // عدد العينات المقدر بناءً على حجم المنطقة
      let sampleCount = 10;
      if (raw.areaAr.includes('المركز') || raw.areaAr.includes('المركز التجاري')) sampleCount = 35;
      else if (raw.areaAr.includes('السوق') || raw.areaAr.includes('الصناعية')) sampleCount = 20;
      else sampleCount = 12;

      let confidence: 'high' | 'medium' | 'low' = 'medium';
      if (sampleCount >= 30) confidence = 'high';
      else if (sampleCount >= 15) confidence = 'medium';
      else confidence = 'low';

      return {
        ...raw,
        propertyType: propType as RentDataPoint['propertyType'],
        avgRentPerSqm: adjustedAvg,
        rentPerSqmRange: `${adjustedMin} - ${adjustedMax}`,
        monthlyRentRange: `${adjustedMin * 50} - ${adjustedMax * 200}`, // تقدير تقريبي
        sampleCount,
        confidence,
      };
    });
  });
}

// دالة للبحث عن تقدير إيجار
export function findRentEstimate(
  governorateCode: string,
  areaName: string,
  propertyType: 'shop' | 'mall_unit' | 'kiosk' | 'shared' = 'shop'
): RentDataPoint | null {
  const estimates = buildRentEstimates();
  
  // بحث دقيق أولاً
  let match = estimates.find(e => 
    e.governorateCode === governorateCode && 
    e.propertyType === propertyType &&
    (e.areaAr.includes(areaName) || e.areaEn.toLowerCase().includes(areaName.toLowerCase()))
  );
  
  // بحث أوسع: المحافظة فقط
  if (!match) {
    match = estimates.find(e => 
      e.governorateCode === governorateCode && 
      e.propertyType === propertyType
    );
  }
  
  // قيمة افتراضية للمحافظة
  if (!match) {
    const govData = estimates.filter(e => e.governorateCode === governorateCode && e.propertyType === propertyType);
    if (govData.length > 0) {
      const avg = Math.round(govData.reduce((s, d) => s + d.avgRentPerSqm, 0) / govData.length);
      return {
        ...govData[0],
        areaAr: 'متوسط المحافظة',
        areaEn: 'Governorate Average',
        avgRentPerSqm: avg,
        rentPerSqmRange: `${Math.round(avg * 0.7)} - ${Math.round(avg * 1.4)}`,
        sampleCount: govData.reduce((s, d) => s + d.sampleCount, 0),
        confidence: 'medium',
      };
    }
  }
  
  return match || null;
}

// تصدير للـ API
export const RENT_ESTIMATES = buildRentEstimates();