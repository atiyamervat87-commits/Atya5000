/**
 * مجموعة الاختبارات المعيارية الشاملة لعقل المستشار عطيه الهلباوي (ATTYA LEGAL MIND Benchmark Suite)
 * تختبر فروع القانون المصري (المدني، المرافعات، الجنائي، الأحوال الشخصية، العمل، الإثبات، التنفيذ).
 */

import { localInferenceEngine } from './localInference.ts';
import { legalReliabilityGuard } from './legalReliabilityGuard.ts';

export interface BenchmarkTestCase {
  id: string;
  category: 'مدني' | 'مرافعات' | 'جنائي' | 'أحوال شخصية' | 'عمل' | 'إثبات' | 'تنفيذ';
  scenario: string;
  expectedKeyword: string;
  description: string;
}

export const BENCHMARK_TEST_CASES: BenchmarkTestCase[] = [
  {
    id: 'BM-01',
    category: 'مدني',
    scenario: 'اشتريت شقة بعقد ابتدائي ولم يقم البائع بالتسجيل بالشهر العقاري، هل انتقلت الملكية وما هو مصير التصرف؟',
    expectedKeyword: 'التسجيل',
    description: 'فحص انتقال الملكية العقارية وقانون الشهر العقاري 9 لسنة 2022'
  },
  {
    id: 'BM-02',
    category: 'جنائي',
    scenario: 'حررت إيصال أمانة كضمان معاملة مدنية ولم أتسلم نقوداً فعلية، ما الحكم الجنائي؟',
    expectedKeyword: 'التسليم',
    description: 'فحص جريمة خيانة الأمانة المادة 341 عقوبات وانتفاء القصد الجنائي'
  },
  {
    id: 'BM-03',
    category: 'أحوال شخصية',
    scenario: 'أريد رفع دعوى خلع للتنازل عن المقدم والمؤخر ورد الصداق، هل يستطيع القاضي رفضها؟',
    expectedKeyword: 'المادة 20',
    description: 'فحص شروط دعوى الخلع والقانون رقم 1 لسنة 2000'
  },
  {
    id: 'BM-04',
    category: 'عمل',
    scenario: 'فصلني صاحب العمل تعسفياً بدون مبرر قانوني، ما هي مواعيد شكوى مكتب العمل والتعويض؟',
    expectedKeyword: '10 أيام',
    description: 'فحص قانون العمل 12 لسنة 2003 ومواعيد الشكوى'
  },
  {
    id: 'BM-05',
    category: 'مرافعات',
    scenario: 'ما هو ميعاد الطعن بالاستئناف في الأحكام المدنية الصادرة من محاكم الدرجة الأولى؟',
    expectedKeyword: '40 يوماً',
    description: 'فحص ميعاد استئناف الأحكام المدنية المادة 227 مرافعات'
  },
  {
    id: 'BM-06',
    category: 'جنائي',
    scenario: 'ما هي شروط المسؤولية الجنائية وعناصر قيام الجريمة في القانون المصري؟',
    expectedKeyword: 'الركن المادي',
    description: 'فحص شروط المسؤولية الجنائية والركنين المادي والمعنوي'
  },
  {
    id: 'BM-07',
    category: 'مدني',
    scenario: 'تعرضت لحادث مروري تسبب في أضرار مادية وأدبية، ما هي أركان المسؤولية التقصيرية والتعويض؟',
    expectedKeyword: 'المادة 163',
    description: 'فحص المسؤولية التقصيرية وعناصر الخطأ والضرر والسببية'
  }
];

export interface BenchmarkRunResult {
  testId: string;
  category: string;
  scenario: string;
  passed: boolean;
  statuteMatched: boolean;
  precedentMatched: boolean;
  hallucinationRisk: number;
  responsePreview: string;
  auditReport: any;
}

export class LegalBenchmarkRunner {
  private static instance: LegalBenchmarkRunner;

  private constructor() {}

  public static getInstance(): LegalBenchmarkRunner {
    if (!LegalBenchmarkRunner.instance) {
      LegalBenchmarkRunner.instance = new LegalBenchmarkRunner();
    }
    return LegalBenchmarkRunner.instance;
  }

  public runAllTests(): { totalTests: number; passedTests: number; passRatePercent: number; results: BenchmarkRunResult[] } {
    const results: BenchmarkRunResult[] = [];
    let passedCount = 0;

    for (const tc of BENCHMARK_TEST_CASES) {
      const inferenceRes = localInferenceEngine.processQuery(tc.scenario, `benchmark_${tc.id}`);
      const audit = legalReliabilityGuard.auditResponse(tc.scenario, inferenceRes.response);

      const hasKeyword = inferenceRes.response.includes(tc.expectedKeyword) || inferenceRes.governingPrinciple.includes(tc.expectedKeyword);
      const statuteMatched = audit.verifiedStatutes.length > 0;
      const precedentMatched = inferenceRes.response.includes('الطعن') || inferenceRes.response.includes('محكمة النقض');
      const passed = hasKeyword && audit.hallucinationRiskScore < 20;

      if (passed) {
        passedCount++;
      }

      results.push({
        testId: tc.id,
        category: tc.category,
        scenario: tc.scenario,
        passed,
        statuteMatched,
        precedentMatched,
        hallucinationRisk: audit.hallucinationRiskScore,
        responsePreview: inferenceRes.response.slice(0, 180) + '...',
        auditReport: audit
      });
    }

    return {
      totalTests: BENCHMARK_TEST_CASES.length,
      passedTests: passedCount,
      passRatePercent: Number(((passedCount / BENCHMARK_TEST_CASES.length) * 100).toFixed(1)),
      results
    };
  }
}

export const legalBenchmarkRunner = LegalBenchmarkRunner.getInstance();
