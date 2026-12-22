import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Calculator,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Wallet,
  Share2,
  Copy,
  Check,
  RotateCcw,
  Info,
  Building2,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Moon,
  Train,
  ShieldAlert,
  UserCheck,
  Landmark,
  HeartPulse,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Sliders,
  BarChart3,
  Layers,
  Settings2,
} from 'lucide-react';
import { PrCardSection } from './components/PrCardSection'

// ============================================================================
// 年度別 制度定数（法改正時は該当年度のみ更新）
// ============================================================================
const RULES = {
  2026: {
    year: 2026,
    shortLabel: '2026年制度',
    label: '2026年制度（令和8年）',
    provisional: false,
    lastUpdated: '2026年12月22日確認',
    sources: '国税庁・日本年金機構',
    taxWalls: [
      {
        id: 'parent_deduction',
        category: 'tax',
        label: '親の扶養控除（所得税）',
        amount: 1360000,
        shortDesc: '親の所得税上の一般扶養控除に影響する目安',
        forAgeGroup: 'all',
      },
      {
        id: 'self_income_tax',
        category: 'tax',
        label: '本人の所得税',
        amount: 1780000,
        shortDesc: '本人に所得税が発生し始める目安',
        forAgeGroup: 'all',
      },
      {
        id: 'special_relative',
        category: 'tax',
        label: '特定親族特別控除（上限）',
        amount: 1970000,
        shortDesc: '19〜22歳の子を持つ親の控除上限目安',
        forAgeGroup: '19-22',
      },
    ],
    insuranceWalls: [
      {
        id: 'health_ins_150',
        category: 'insurance',
        label: '健康保険の扶養（19〜22歳）',
        amount: 1500000,
        shortDesc: '19〜22歳（配偶者を除く）の年間収入未満基準',
        forAgeGroup: '19-22',
      },
      {
        id: 'health_ins_130',
        category: 'insurance',
        label: '健康保険の扶養（原則）',
        amount: 1300000,
        shortDesc: '19〜22歳以外の方の年間収入未満基準',
        forAgeGroup: 'other',
      },
    ],
    weeklySocialInsuranceLimit: 20,
    weeklySocialInsuranceCaution: 17,
    notes: {
      wageRequirement:
        '2026年10月より短時間労働者の社会保険加入における月額8.8万円の賃金要件が撤廃されています。1社あたり週20時間以上の勤務は加入対象となる可能性があります。',
      healthContract:
        '2026年4月からは労働契約内容に基づく年間収入の判定方法も導入されています。健康保険の扶養は暦年ではなく「今後1年間の見込み収入（原則・交通費込み）」で判定されます。',
      daytimeStudent:
        '昼間学生は原則として短時間労働者の社会保険加入要件（週20時間）の対象外ですが、休学中・夜間・通信や雇用条件によっては対象となる場合があります。',
    },
  },
  2027: {
    year: 2027,
    shortLabel: '2027年(暫定)',
    label: '2027年（暫定・現行法ベース）',
    provisional: true,
    lastUpdated: '2026年12月時点の現行法ベース（法改正時に更新予定）',
    sources: '国税庁・日本年金機構',
    taxWalls: [
      {
        id: 'parent_deduction',
        category: 'tax',
        label: '親の扶養控除（所得税）',
        amount: 1360000,
        shortDesc: '親の所得税上の一般扶養控除に影響する目安（暫定）',
        forAgeGroup: 'all',
      },
      {
        id: 'self_income_tax',
        category: 'tax',
        label: '本人の所得税',
        amount: 1780000,
        shortDesc: '本人に所得税が発生し始める目安（暫定）',
        forAgeGroup: 'all',
      },
      {
        id: 'special_relative',
        category: 'tax',
        label: '特定親族特別控除（上限）',
        amount: 1970000,
        shortDesc: '19〜22歳の子を持つ親の控除上限目安（暫定）',
        forAgeGroup: '19-22',
      },
    ],
    insuranceWalls: [
      {
        id: 'health_ins_150',
        category: 'insurance',
        label: '健康保険の扶養（19〜22歳）',
        amount: 1500000,
        shortDesc: '19〜22歳（配偶者を除く）の年間収入未満基準（暫定）',
        forAgeGroup: '19-22',
      },
      {
        id: 'health_ins_130',
        category: 'insurance',
        label: '健康保険の扶養（原則）',
        amount: 1300000,
        shortDesc: '19〜22歳以外の方の年間収入未満基準（暫定）',
        forAgeGroup: 'other',
      },
    ],
    weeklySocialInsuranceLimit: 20,
    weeklySocialInsuranceCaution: 17,
    notes: {
      wageRequirement:
        '短時間労働者の社会保険加入における月額8.8万円の賃金要件は撤廃済みです。1社あたり週20時間以上の勤務は加入対象となる可能性があります。',
      healthContract:
        '健康保険の扶養は暦年ではなく「今後1年間の見込み収入（原則・交通費込み）」や労働契約内容をもとに判定されます。',
      daytimeStudent:
        '昼間学生は原則として短時間労働者の社会保険加入要件（週20時間）の対象外ですが、休学中・夜間・通信や雇用条件によっては対象となる場合があります。',
    },
  },
};

const STORAGE_KEY_V2 = 'shift_wall_simulator_v2';
const DEFAULT_WAGE_FALLBACK = 1200;

const JOB_COLORS = [
  '#4f46e5', // indigo-600
  '#0ea5e9', // sky-500
  '#10b981', // emerald-500
  '#8b5cf6', // violet-500
  '#f59e0b', // amber-500
  '#ec4899', // pink-500
];

// サンプルデータ（「サンプルデータで動きを試す」用）
const SAMPLE_STATE = {
  year: 2026,
  ageGroup: '19-22',
  studentType: 'daytime_student',
  ytdIncome: 450000,
  remainingMonths: 6,
  primaryWallId: 'health_ins_150',
  jobs: [
    {
      id: 'sample-1',
      name: '居酒屋バイト（サンプル）',
      enabled: true,
      inputMode: 'monthly_hours', // 'weekly_hours' | 'monthly_hours' | 'direct_monthly'
      hourlyWage: 1200,
      weeklyHoursInput: 10,
      monthlyRegularHours: 40,
      nightHours: 10,
      directMonthlyPay: 63000,
      monthlyTransport: 6000,
      color: JOB_COLORS[0],
    },
    {
      id: 'sample-2',
      name: '長期インターン（サンプル）',
      enabled: true,
      inputMode: 'weekly_hours',
      hourlyWage: 1300,
      weeklyHoursInput: 6,
      monthlyRegularHours: 26,
      nightHours: 0,
      directMonthlyPay: 33800,
      monthlyTransport: 4000,
      color: JOB_COLORS[1],
    },
  ],
};

// 数値フォーマット用ヘルパー
const formatYen = (num) => new Intl.NumberFormat('ja-JP').format(Math.round(num || 0));
const formatMan = (num) => {
  const man = (num || 0) / 10000;
  return Number.isInteger(man) ? `${man}` : man.toFixed(1);
};

// 1つのバイト先の月間収入・時間を税金ベース（交通費除く）と健康保険ベース（交通費含む）で分離計算
const calcJobMetrics = (job) => {
  const wage = Math.max(0, Number(job.hourlyWage) || DEFAULT_WAGE_FALLBACK);
  const transport = Math.max(0, Number(job.monthlyTransport) || 0);
  const nightHours = Math.max(0, Number(job.nightHours) || 0);

  let regularHours = 0;
  let taxableMonthly = 0;

  if (job.inputMode === 'weekly_hours') {
    const wHours = Math.max(0, Number(job.weeklyHoursInput) || 0);
    regularHours = wHours * 4.33;
    taxableMonthly = regularHours * wage + nightHours * wage * 1.25;
  } else if (job.inputMode === 'direct_monthly') {
    taxableMonthly = Math.max(0, Number(job.directMonthlyPay) || 0);
    const nightPay = nightHours * wage * 1.25;
    const remPay = Math.max(0, taxableMonthly - nightPay);
    regularHours = wage > 0 ? remPay / wage : 0;
  } else {
    // 'monthly_hours'
    regularHours = Math.max(0, Number(job.monthlyRegularHours) || 0);
    taxableMonthly = regularHours * wage + nightHours * wage * 1.25;
  }

  const totalMonthlyHours = regularHours + nightHours;
  const weeklyHours = totalMonthlyHours / 4.33;
  const insuranceMonthly = taxableMonthly + transport;
  const effectiveHourlyWage = totalMonthlyHours > 0 ? taxableMonthly / totalMonthlyHours : wage;

  return {
    wage,
    regularHours,
    nightHours,
    totalMonthlyHours,
    weeklyHours,
    taxableMonthly,
    transport,
    insuranceMonthly,
    effectiveHourlyWage,
  };
};

export default function App() {
  // 画面ステップ: 1 = かんたん診断, 2 = 診断結果＆詳細
  const [step, setStep] = useState(1);
  const [activeTab, setActiveTab] = useState('walls'); // 'walls' | 'jobs' | 'charts'

  // 年度
  const [ruleYear, setRuleYear] = useState(2026);
  const currentRule = RULES[ruleYear] || RULES[2026];

  // localStorage に前回データがあるか（初回ロード時は必ずSTEP 1で空欄表示）
  const [savedSnapshot, setSavedSnapshot] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_V2);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.jobs) && parsed.jobs.length > 0) {
          setSavedSnapshot(parsed);
        }
      }
    } catch (e) {
      console.error('Failed to read localStorage:', e);
    }
  }, []);

  // STEP 1 用フォームステート（初期値は必ず空欄）
  const [step1AgeGroup, setStep1AgeGroup] = useState('19-22');
  const [step1StudentType, setStep1StudentType] = useState('daytime_student');
  const [step1YtdInput, setStep1YtdInput] = useState('');
  const [step1RemainingMonths, setStep1RemainingMonths] = useState(6);
  const [step1MonthlyInput, setStep1MonthlyInput] = useState('');
  const [step1HourlyWageInput, setStep1HourlyWageInput] = useState('');
  const [step1Error, setStep1Error] = useState('');

  // STEP 2 用本体ステート
  const [ageGroup, setAgeGroup] = useState('19-22');
  const [studentType, setStudentType] = useState('daytime_student');
  const [ytdIncome, setYtdIncome] = useState(0);
  const [remainingMonths, setRemainingMonths] = useState(6);
  const [primaryWallId, setPrimaryWallId] = useState('health_ins_150');
  const [jobs, setJobs] = useState([]);
  const [expandedJobId, setExpandedJobId] = useState(null);

  // 来月シフト増減クイック試算（-20h 〜 +40h）
  const [nextMonthDeltaHours, setNextMonthDeltaHours] = useState(0);

  // シェアコピー状態
  const [copied, setCopied] = useState(false);
  const [showManualCopy, setShowManualCopy] = useState(false);

  // 画面ステップ（STEP 1 ⇔ STEP 2）切り替え時にページ先頭へスクロール
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [step]);

  // STEP 2 の状態を localStorage に自動保存
  useEffect(() => {
    if (step !== 2 || jobs.length === 0) return;
    const payload = {
      year: ruleYear,
      ageGroup,
      studentType,
      ytdIncome,
      remainingMonths,
      primaryWallId,
      jobs,
    };
    try {
      localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(payload));
      setSavedSnapshot(payload);
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }, [step, ruleYear, ageGroup, studentType, ytdIncome, remainingMonths, primaryWallId, jobs]);

  // 前回の続きを見る
  const handleResumeSaved = () => {
    if (!savedSnapshot) return;
    setRuleYear(savedSnapshot.year || 2026);
    setAgeGroup(savedSnapshot.ageGroup || '19-22');
    setStudentType(savedSnapshot.studentType || 'daytime_student');
    setYtdIncome(Number(savedSnapshot.ytdIncome) || 0);
    setRemainingMonths(Number(savedSnapshot.remainingMonths) || 6);
    setPrimaryWallId(
      savedSnapshot.primaryWallId ||
        (savedSnapshot.ageGroup === 'other' ? 'health_ins_130' : 'health_ins_150')
    );
    setJobs(savedSnapshot.jobs || []);
    setExpandedJobId(savedSnapshot.jobs?.[0]?.id || null);
    setNextMonthDeltaHours(0);
    setStep(2);
  };

  // 保存データをクリアして新しく診断
  const handleClearSaved = () => {
    try {
      localStorage.removeItem(STORAGE_KEY_V2);
    } catch (e) {
      console.error(e);
    }
    setSavedSnapshot(null);
  };

  // サンプルデータで動きを試す
  const handleLoadSample = () => {
    setRuleYear(SAMPLE_STATE.year);
    setAgeGroup(SAMPLE_STATE.ageGroup);
    setStudentType(SAMPLE_STATE.studentType);
    setYtdIncome(SAMPLE_STATE.ytdIncome);
    setRemainingMonths(SAMPLE_STATE.remainingMonths);
    setPrimaryWallId(SAMPLE_STATE.primaryWallId);
    setJobs(SAMPLE_STATE.jobs);
    setExpandedJobId(SAMPLE_STATE.jobs[0].id);
    setNextMonthDeltaHours(0);
    setStep(2);
  };

  // STEP 1 → STEP 2 診断実行
  const handleDiagnose = (e) => {
    e.preventDefault();
    if (step1YtdInput.trim() === '' || step1MonthlyInput.trim() === '') {
      setStep1Error('「今年すでに稼いだ金額」と「これからの月収見込み」を入力してください（0円の場合は 0 と入力）。');
      return;
    }

    const parsedYtd = Math.max(0, Number(step1YtdInput) || 0);
    const parsedMonthly = Math.max(0, Number(step1MonthlyInput) || 0);
    const parsedWage =
      step1HourlyWageInput.trim() !== '' && Number(step1HourlyWageInput) > 0
        ? Number(step1HourlyWageInput)
        : DEFAULT_WAGE_FALLBACK;
    const estMonthlyHours = parsedWage > 0 ? Math.round((parsedMonthly / parsedWage) * 10) / 10 : 0;

    const initialJob = {
      id: `job-${Date.now()}`,
      name: 'メインのバイト先',
      enabled: true,
      inputMode: 'direct_monthly',
      hourlyWage: parsedWage,
      weeklyHoursInput: Math.round((estMonthlyHours / 4.33) * 10) / 10,
      monthlyRegularHours: estMonthlyHours,
      nightHours: 0,
      directMonthlyPay: parsedMonthly,
      monthlyTransport: 0,
      color: JOB_COLORS[0],
    };

    setStep1Error('');
    setAgeGroup(step1AgeGroup);
    setStudentType(step1StudentType);
    setYtdIncome(parsedYtd);
    setRemainingMonths(Number(step1RemainingMonths) || 6);
    setPrimaryWallId(step1AgeGroup === '19-22' ? 'health_ins_150' : 'health_ins_130');
    setJobs([initialJob]);
    setExpandedJobId(initialJob.id);
    setNextMonthDeltaHours(0);
    setActiveTab('walls');
    setStep(2);
  };

  // 年齢区分切替（STEP 2 内）
  const handleAgeGroupChangeStep2 = (nextAge) => {
    setAgeGroup(nextAge);
    if (nextAge === '19-22' && primaryWallId === 'health_ins_130') {
      setPrimaryWallId('health_ins_150');
    } else if (nextAge === 'other' && (primaryWallId === 'health_ins_150' || primaryWallId === 'special_relative')) {
      setPrimaryWallId('health_ins_130');
    }
  };

  // 該当する壁リスト
  const applicableTaxWalls = useMemo(
    () => currentRule.taxWalls.filter((w) => w.forAgeGroup === 'all' || w.forAgeGroup === ageGroup),
    [currentRule, ageGroup]
  );

  const applicableInsuranceWalls = useMemo(
    () => currentRule.insuranceWalls.filter((w) => w.forAgeGroup === 'all' || w.forAgeGroup === ageGroup),
    [currentRule, ageGroup]
  );

  const allApplicableWalls = useMemo(
    () => [...applicableInsuranceWalls, ...applicableTaxWalls],
    [applicableInsuranceWalls, applicableTaxWalls]
  );

  const primaryWall = useMemo(() => {
    return (
      allApplicableWalls.find((w) => w.id === primaryWallId) ||
      applicableInsuranceWalls[0] ||
      applicableTaxWalls[0]
    );
  }, [allApplicableWalls, primaryWallId, applicableInsuranceWalls, applicableTaxWalls]);

  // コア計算エンジン（税金ベースと健康保険ベースを厳密に分離）
  const calc = useMemo(() => {
    const activeJobs = jobs.filter((j) => j.enabled);

    let totalTaxableMonthly = 0;
    let totalMonthlyTransport = 0;
    let totalInsuranceMonthly = 0;
    let totalMonthlyHours = 0;
    let totalWeeklyHoursCombined = 0;
    let weightedWageNumerator = 0;

    const jobBreakdowns = activeJobs.map((job) => {
      const m = calcJobMetrics(job);
      totalTaxableMonthly += m.taxableMonthly;
      totalMonthlyTransport += m.transport;
      totalInsuranceMonthly += m.insuranceMonthly;
      totalMonthlyHours += m.totalMonthlyHours;
      totalWeeklyHoursCombined += m.weeklyHours;
      weightedWageNumerator += m.effectiveHourlyWage * m.totalMonthlyHours;
      return {
        ...job,
        metrics: m,
      };
    });

    // 加重平均時給
    const weightedAvgHourlyWage =
      totalMonthlyHours > 0
        ? weightedWageNumerator / totalMonthlyHours
        : activeJobs.length > 0
          ? activeJobs.reduce((acc, j) => acc + (Number(j.hourlyWage) || DEFAULT_WAGE_FALLBACK), 0) /
            activeJobs.length
          : DEFAULT_WAGE_FALLBACK;

    const ytd = Math.max(0, Number(ytdIncome) || 0);
    const months = Math.max(1, Math.min(12, Number(remainingMonths) || 1));

    // ① 税金ベース（暦年 1〜12月・交通費除く）
    const projectedTaxIncome = ytd + months * totalTaxableMonthly;

    // ② 健康保険ベース（今後12ヶ月見込みペース・交通費含む）
    const annualizedInsuranceIncome = totalInsuranceMonthly * 12;

    // 税金の壁評価
    const taxResults = applicableTaxWalls.map((wall) => {
      const projectedDiff = wall.amount - projectedTaxIncome;
      const remainingFromNow = wall.amount - ytd;
      const safeMonthlyLimit = Math.max(0, remainingFromNow / months);
      const safeWeeklyHours =
        weightedAvgHourlyWage > 0 ? safeMonthlyLimit / weightedAvgHourlyWage / 4.33 : 0;
      const progressPct = Math.min(100, Math.max(0, (projectedTaxIncome / wall.amount) * 100));
      const ytdPct = Math.min(100, Math.max(0, (ytd / wall.amount) * 100));

      let status = 'safe';
      if (projectedDiff < 0) status = 'over';
      else if (projectedDiff <= wall.amount * 0.12) status = 'caution';

      return {
        ...wall,
        basis: 'tax',
        currentValue: projectedTaxIncome,
        diff: projectedDiff,
        safeMonthlyLimit,
        safeWeeklyHours,
        progressPct,
        ytdPct,
        status,
      };
    });

    // 健康保険の壁評価（未満基準）
    const insuranceResults = applicableInsuranceWalls.map((wall) => {
      const diff = wall.amount - annualizedInsuranceIncome;
      const safeMonthlyTotal = Math.floor((wall.amount - 1) / 12);
      const safeMonthlyWageOnly = Math.max(0, safeMonthlyTotal - totalMonthlyTransport);
      const safeWeeklyHours =
        weightedAvgHourlyWage > 0 ? safeMonthlyWageOnly / weightedAvgHourlyWage / 4.33 : 0;
      const progressPct = Math.min(100, Math.max(0, (annualizedInsuranceIncome / wall.amount) * 100));

      let status = 'safe';
      if (annualizedInsuranceIncome >= wall.amount) status = 'over';
      else if (diff <= wall.amount * 0.12) status = 'caution';

      return {
        ...wall,
        basis: 'insurance',
        currentValue: annualizedInsuranceIncome,
        diff,
        safeMonthlyTotal,
        safeWeeklyHours,
        progressPct,
        status,
      };
    });

    const allResults = [...insuranceResults, ...taxResults];
    const primaryResult = allResults.find((r) => r.id === primaryWall?.id) || allResults[0];

    // 勤務先ごとの週20時間チェック
    const anySingleJobOver20 = jobBreakdowns.some(
      (j) => j.metrics.weeklyHours >= currentRule.weeklySocialInsuranceLimit
    );
    const anySingleJobCaution = jobBreakdowns.some(
      (j) =>
        j.metrics.weeklyHours >= currentRule.weeklySocialInsuranceCaution &&
        j.metrics.weeklyHours < currentRule.weeklySocialInsuranceLimit
    );
    const combinedOver20ButAllSingleUnder20 =
      totalWeeklyHoursCombined >= currentRule.weeklySocialInsuranceLimit && !anySingleJobOver20;

    // 来月シフト増減クイック試算
    const deltaPay = Math.round(nextMonthDeltaHours * weightedAvgHourlyWage);
    const projectedTaxWithDelta = Math.max(0, projectedTaxIncome + deltaPay);
    const nextMonthInsurancePace = Math.max(0, totalInsuranceMonthly + deltaPay);
    const annualizedInsuranceIfContinued = nextMonthInsurancePace * 12;

    // グラフ用データ（暦年1〜12月・税金ベース）
    // 過去月分は「均等割・推定」として明記
    const pastMonthsCount = Math.max(0, 12 - months);
    const chartData = [];
    for (let m = 1; m <= 12; m++) {
      let pastEst = null;
      let futureProj = null;

      if (pastMonthsCount > 0) {
        if (m < pastMonthsCount) {
          pastEst = Math.round((ytd / pastMonthsCount) * m);
        } else if (m === pastMonthsCount) {
          pastEst = Math.round(ytd);
          futureProj = Math.round(ytd);
        } else {
          const ahead = m - pastMonthsCount;
          futureProj = Math.round(ytd + totalTaxableMonthly * ahead);
        }
      } else {
        futureProj = Math.round(ytd + totalTaxableMonthly * m);
      }

      chartData.push({
        month: `${m}月`,
        過去分推定: pastEst !== null ? Number((pastEst / 10000).toFixed(1)) : null,
        予測累計: futureProj !== null ? Number((futureProj / 10000).toFixed(1)) : null,
      });
    }

    return {
      ytd,
      months,
      totalTaxableMonthly,
      totalMonthlyTransport,
      totalInsuranceMonthly,
      totalMonthlyHours,
      totalWeeklyHoursCombined,
      weightedAvgHourlyWage,
      projectedTaxIncome,
      annualizedInsuranceIncome,
      jobBreakdowns,
      taxResults,
      insuranceResults,
      primaryResult,
      anySingleJobOver20,
      anySingleJobCaution,
      combinedOver20ButAllSingleUnder20,
      deltaPay,
      projectedTaxWithDelta,
      nextMonthInsurancePace,
      annualizedInsuranceIfContinued,
      chartData,
    };
  }, [
    jobs,
    ytdIncome,
    remainingMonths,
    applicableTaxWalls,
    applicableInsuranceWalls,
    primaryWall,
    currentRule,
    nextMonthDeltaHours,
  ]);

  // バイト先操作
  const handleAddJob = () => {
    const id = `job-${Date.now()}`;
    const newJob = {
      id,
      name: `バイト先 ${jobs.length + 1}`,
      enabled: true,
      inputMode: 'weekly_hours',
      hourlyWage: 1200,
      weeklyHoursInput: 8,
      monthlyRegularHours: 34,
      nightHours: 0,
      directMonthlyPay: 41500,
      monthlyTransport: 3000,
      color: JOB_COLORS[jobs.length % JOB_COLORS.length],
    };
    setJobs((prev) => [...prev, newJob]);
    setExpandedJobId(id);
  };

  const handleUpdateJob = (id, field, value) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, [field]: value } : j)));
  };

  const handleDeleteJob = (id) => {
    setJobs((prev) => prev.filter((j) => j.id !== id));
    if (expandedJobId === id) setExpandedJobId(null);
  };

  // Xシェア用テキスト
  const shareText = useMemo(() => {
    const p = calc.primaryResult;
    if (!p) return '';
    const taxMan = formatMan(calc.projectedTaxIncome);
    const insMan = formatMan(calc.annualizedInsuranceIncome);
    const wallMan = formatMan(p.amount);
    const weeklyStr = `${p.safeWeeklyHours.toFixed(1)}時間`;
    const statusStr =
      p.status === 'over'
        ? `${formatYen(Math.abs(p.diff))}円超過見込み`
        : `あと${formatYen(p.diff)}円`;

    return `今年のバイト年収見込み（税金ベース）${taxMan}万円／健康保険ペース年${insMan}万円！\n${p.label}（${wallMan}万円）まで${statusStr}（週${weeklyStr}までOK） #大学生バイト #扶養の壁 #${ruleYear}年制度`;
  }, [calc, ruleYear]);

  // iframe等の制限環境でも動作するフォールバック付きコピー処理
  const fallbackCopyText = (text) => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '0';
      textarea.style.left = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const succeeded = document.execCommand('copy');
      document.body.removeChild(textarea);
      return succeeded;
    } catch {
      return false;
    }
  };

  const handleCopyShare = async () => {
    if (!shareText) return;
    setShowManualCopy(false);

    // 1. まず標準の Clipboard API を試行
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2400);
        return;
      } catch {
        // Permissions-Policy 等でブロックされた場合はフォールバックへ進む
      }
    }

    // 2. document.execCommand('copy') でフォールバック試行
    const fallbackSucceeded = fallbackCopyText(shareText);
    if (fallbackSucceeded) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } else {
      // 3. すべてブロックされた場合は手動コピー用の枠を表示
      setShowManualCopy(true);
    }
  };

  const handleShareX = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // グラフY軸上限
  const yAxisMax = useMemo(() => {
    const maxTaxWall = Math.max(...applicableTaxWalls.map((w) => w.amount), 1500000);
    const maxVal = Math.max(calc.projectedTaxIncome, maxTaxWall);
    return Math.ceil(((maxVal / 10000) * 1.15) / 10) * 10;
  }, [applicableTaxWalls, calc.projectedTaxIncome]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-16 selection:bg-indigo-100 selection:text-indigo-900">
      {/* ==================== コンパクトヘッダー ==================== */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 flex items-center justify-center text-white shadow-sm shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate leading-tight">
                シフト＆年収の壁シミュレーター
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                  登録不要・概算
                </span>
                {currentRule.provisional && (
                  <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                    暫定ベース
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 年度セレクターピル */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 shrink-0">
            {[2026, 2027].map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setRuleYear(yr)}
                className={`px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                  ruleYear === yr
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {RULES[yr].shortLabel}
              </button>
            ))}
          </div>
        </div>
      </header>
      {/* ==================== PR表記 ==================== */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-2.5 text-right">
        <p className="text-[11px] text-slate-500">
          ※PR：当サイトはアフィリエイト広告を利用しています
        </p>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6">
        {/* ==================== STEP 1: かんたん診断 ==================== */}
        {step === 1 && (
          <div className="max-w-xl mx-auto space-y-5">
            {/* リピーター向けバナー（localStorage にデータがある場合のみ表示） */}
            {savedSnapshot && (
              <div className="bg-indigo-50/90 border border-indigo-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-indigo-950">前回の診断データが残っています</p>
                    <p className="text-xs text-indigo-700 mt-0.5">
                      登録済みのバイト先（{savedSnapshot.jobs?.length || 1}件）からすぐに再開できます。
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleResumeSaved}
                    className="flex-1 sm:flex-none px-3.5 py-2 text-xs font-bold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-xs cursor-pointer"
                  >
                    前回の続きを見る
                  </button>
                  <button
                    type="button"
                    onClick={handleClearSaved}
                    className="px-3 py-2 text-xs font-medium rounded-xl bg-white text-slate-600 border border-indigo-200 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    クリア
                  </button>
                </div>
              </div>
            )}

            {/* メイン入力カード */}
            <form
              onSubmit={handleDiagnose}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6"
            >
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                  STEP 1 / かんたん診断
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight pt-1">
                  今年、いくら稼いでいますか？
                </h2>
                <p className="text-sm text-slate-500 leading-relaxed">
                  30秒で今年の着地見込みと、あと週何時間働けるかを診断します。掛け持ちや交通費の細かい調整は結果画面で設定できます。
                </p>
              </div>

              {/* ① 年齢区分 */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 inline-flex items-center justify-center text-[11px]">
                    1
                  </span>
                  年齢区分
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: '19-22', label: '19〜22歳（大学生世代）' },
                    { id: 'other', label: 'それ以外' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStep1AgeGroup(opt.id)}
                      className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                        step1AgeGroup === opt.id
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* ② 学生区分 */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 inline-flex items-center justify-center text-[11px]">
                    2
                  </span>
                  学生区分
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: 'daytime_student', label: '昼間学生' },
                    { id: 'other', label: '夜間・通信・休学・非学生' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStep1StudentType(opt.id)}
                      className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                        step1StudentType === opt.id
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* ③ 今年すでに稼いだ金額 ＋ 残り月数 */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-8 space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 inline-flex items-center justify-center text-[11px]">
                      3
                    </span>
                    今年すでに稼いだ金額
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      placeholder="例: 450000"
                      value={step1YtdInput}
                      onChange={(e) => {
                        setStep1YtdInput(e.target.value);
                        if (step1Error) setStep1Error('');
                      }}
                      className="w-full px-4 py-3 pr-10 text-base font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:bg-white transition-colors"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                      円
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    1月〜先月までの給与合計（交通費は除く目安）／まだ0円なら 0
                  </p>
                </div>

                <div className="sm:col-span-4 space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block pt-0.5">残り月数</label>
                  <select
                    value={step1RemainingMonths}
                    onChange={(e) => setStep1RemainingMonths(Number(e.target.value))}
                    className="w-full px-3 py-3 text-base font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        残り {m}ヶ月
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* ④ これからの月収見込み ＋ 時給（任意） */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-7 space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 inline-flex items-center justify-center text-[11px]">
                      4
                    </span>
                    これからの月収見込み
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      placeholder="例: 80000"
                      value={step1MonthlyInput}
                      onChange={(e) => {
                        setStep1MonthlyInput(e.target.value);
                        if (step1Error) setStep1Error('');
                      }}
                      className="w-full px-4 py-3 pr-10 text-base font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:bg-white transition-colors"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                      円
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">掛け持ちがある場合は合計の目安</p>
                </div>

                <div className="sm:col-span-5 space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block pt-0.5">
                    時給 <span className="font-normal text-slate-400">（任意）</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      placeholder="例: 1200"
                      value={step1HourlyWageInput}
                      onChange={(e) => setStep1HourlyWageInput(e.target.value)}
                      className="w-full px-4 py-3 pr-10 text-base font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:bg-white transition-colors"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                      円
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">未入力時は1,200円で概算</p>
                </div>
              </div>

              {/* バリデーションメッセージ */}
              {step1Error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{step1Error}</span>
                </div>
              )}

              {/* CTA ボタン */}
              <div className="pt-2 space-y-3">
                <button
                  type="submit"
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold text-base shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  あなたの収入を診断する
                  <ArrowRight className="w-5 h-5" />
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline underline-offset-4 cursor-pointer py-1"
                  >
                    サンプルデータで動きを試す（居酒屋＋インターン掛け持ち例）
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* ==================== STEP 2: 診断結果＆詳細画面 ==================== */}
        {step === 2 && calc.primaryResult && (
          <div className="space-y-6">
            {/* トップアクションバー */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  かんたん入力に戻る
                </button>

                {/* プロフィールサマリーチップ */}
                <button
                  type="button"
                  onClick={() => setActiveTab('jobs')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl bg-indigo-50 text-indigo-800 border border-indigo-200/70 hover:bg-indigo-100/70 transition-colors cursor-pointer"
                  title="クリックして詳細設定を編集"
                >
                  <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{ageGroup === '19-22' ? '19〜22歳' : 'それ以外'}</span>
                  <span className="text-indigo-300">/</span>
                  <span>{studentType === 'daytime_student' ? '昼間学生' : '夜間・通信・他'}</span>
                  <span className="text-indigo-300">/</span>
                  <span>残り{calc.months}ヶ月</span>
                </button>
              </div>

              {/* シェアボタン */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'コピー済' : '結果をコピー'}
                </button>
                <button
                  type="button"
                  onClick={handleShareX}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Xでシェア
                </button>
              </div>
            </div>

            {/* クリップボードAPI・execCommand両方が制限された場合の手動コピー枠 */}
            {showManualCopy && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-amber-900">
                    ブラウザの制限により自動コピーできませんでした。下のテキストを選択してコピーしてください。
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowManualCopy(false)}
                    className="text-xs font-semibold text-amber-700 hover:text-amber-900 px-2 py-0.5 rounded cursor-pointer"
                  >
                    閉じる
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={3}
                  value={shareText}
                  onFocus={(e) => e.target.select()}
                  className="w-full text-xs bg-white border border-amber-300 rounded-xl p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            )}

            {/* ヒーロー結論カード */}
            <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-800 p-5 sm:p-7 text-white relative overflow-hidden">
                <div className="absolute -right-12 -top-12 w-52 h-52 rounded-full bg-white/10 blur-3xl pointer-events-none" />

                {/* 優先する壁の選択＆ステータス */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-indigo-200">基準にする壁：</span>
                    <select
                      value={primaryWall.id}
                      onChange={(e) => setPrimaryWallId(e.target.value)}
                      className="text-xs sm:text-sm font-bold bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-white/40 cursor-pointer"
                    >
                      {allApplicableWalls.map((w) => (
                        <option key={w.id} value={w.id} className="text-slate-900">
                          {w.label}（{formatMan(w.amount)}万{w.category === 'insurance' ? '未満' : ''}）
                        </option>
                      ))}
                    </select>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-xs ${
                      calc.primaryResult.status === 'over'
                        ? 'bg-rose-500 text-white'
                        : calc.primaryResult.status === 'caution'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-emerald-400 text-slate-950'
                    }`}
                  >
                    {calc.primaryResult.status === 'over' ? (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" /> 超過見込み
                      </>
                    ) : calc.primaryResult.status === 'caution' ? (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" /> 注意ライン
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> 余裕あり
                      </>
                    )}
                  </span>
                </div>

                {/* メインハイライトボックス */}
                <div className="relative z-10 bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-4 sm:p-5 mb-5">
                  <p className="text-xs text-indigo-100 mb-1">
                    {calc.primaryResult.label}（{formatMan(calc.primaryResult.amount)}万円
                    {calc.primaryResult.basis === 'insurance' ? '未満' : ''}）
                    {calc.primaryResult.status === 'over' ? 'に対する超過見込み' : 'までの残り枠'}
                  </p>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl sm:text-5xl font-extrabold tracking-tight tabular-nums">
                        {calc.primaryResult.status === 'over' ? '+' : ''}
                        {formatYen(Math.abs(calc.primaryResult.diff))}
                      </span>
                      <span className="text-base sm:text-lg font-medium text-indigo-100">円</span>
                    </div>

                    <div className="bg-slate-900/35 rounded-xl px-3.5 py-2 border border-white/10">
                      <p className="text-[11px] text-indigo-200 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {calc.primaryResult.basis === 'insurance'
                          ? '健康保険の扶養内に収める目安'
                          : `残り${calc.months}ヶ月のシフト上限目安`}
                      </p>
                      <p className="text-sm sm:text-base font-bold tabular-nums mt-0.5">
                        {calc.primaryResult.basis === 'insurance' ? (
                          <>
                            月 {formatMan(calc.primaryResult.safeMonthlyTotal)}万円未満（
                            <span className="text-amber-300">
                              週 {calc.primaryResult.safeWeeklyHours.toFixed(1)}時間
                            </span>
                            ）
                          </>
                        ) : (
                          <>
                            月約 {formatMan(calc.primaryResult.safeMonthlyLimit)}万円（
                            <span className="text-amber-300">
                              週 {calc.primaryResult.safeWeeklyHours.toFixed(1)}時間
                            </span>
                            ）までOK
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 2つの分離されたKPI（税金ベース vs 健康保険ベース） */}
                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
                    <p className="text-[11px] text-indigo-200 flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5" />
                      税金ベース着地見込み（1〜12月・交通費除く）
                    </p>
                    <p className="text-xl font-extrabold tabular-nums mt-1">
                      {formatYen(calc.projectedTaxIncome)}{' '}
                      <span className="text-xs font-normal text-indigo-200">
                        円（約{formatMan(calc.projectedTaxIncome)}万円）
                      </span>
                    </p>
                  </div>

                  <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
                    <p className="text-[11px] text-indigo-200 flex items-center gap-1.5">
                      <HeartPulse className="w-3.5 h-3.5" />
                      健康保険ベース年間見込み（今のペース×12ヶ月・交通費含む）
                    </p>
                    <p className="text-xl font-extrabold tabular-nums mt-1">
                      {formatYen(calc.annualizedInsuranceIncome)}{' '}
                      <span className="text-xs font-normal text-indigo-200">
                        円（約{formatMan(calc.annualizedInsuranceIncome)}万円）
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* クイック試算カード：「来月あと＋◯時間シフトを増やしたら？」 */}
            <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    来月あと＋◯時間シフトを増やしたら？
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  {[5, 10, 20].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setNextMonthDeltaHours(h)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        nextMonthDeltaHours === h
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      +{h}h
                    </button>
                  ))}
                  {nextMonthDeltaHours !== 0 && (
                    <button
                      type="button"
                      onClick={() => setNextMonthDeltaHours(0)}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      リセット
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min={-20}
                  max={40}
                  step={1}
                  value={nextMonthDeltaHours}
                  onChange={(e) => setNextMonthDeltaHours(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="shrink-0 text-right min-w-[115px]">
                  <span
                    className={`text-sm font-extrabold tabular-nums ${
                      nextMonthDeltaHours > 0
                        ? 'text-indigo-700'
                        : nextMonthDeltaHours < 0
                          ? 'text-emerald-700'
                          : 'text-slate-500'
                    }`}
                  >
                    {nextMonthDeltaHours > 0 ? `+${nextMonthDeltaHours}` : nextMonthDeltaHours}時間
                  </span>
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    （約{calc.deltaPay >= 0 ? '+' : ''}
                    {formatYen(calc.deltaPay)}円）
                  </p>
                </div>
              </div>

              {nextMonthDeltaHours !== 0 && (
                <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <p className="font-bold text-slate-700 mb-1">税金ベース（今年の着地見込み）</p>
                    <p className="text-slate-900 font-extrabold text-sm tabular-nums">
                      {formatYen(calc.projectedTaxIncome)}円 →{' '}
                      <span className="text-indigo-700">{formatYen(calc.projectedTaxWithDelta)}円</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      親の扶養控除(136万)まで：
                      {1360000 - calc.projectedTaxWithDelta >= 0
                        ? `あと ${formatYen(1360000 - calc.projectedTaxWithDelta)}円`
                        : `${formatYen(Math.abs(1360000 - calc.projectedTaxWithDelta))}円超過`}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <p className="font-bold text-slate-700 mb-1">健康保険ペースへの影響（交通費込み）</p>
                    <p className="text-slate-900 font-extrabold text-sm tabular-nums">
                      来月見込み：{formatYen(calc.nextMonthInsurancePace)}円
                      <span className="text-[11px] font-normal text-slate-500 ml-1">
                        （継続すると年{formatMan(calc.annualizedInsuranceIfContinued)}万円ペース）
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      ※1ヶ月だけの一時的な増加なら直ちに扶養から外れないケースもありますが、毎月続く場合は要注意です。
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* ==================== 3つの詳細タブ ==================== */}
            <section className="space-y-4">
              <div className="bg-slate-200/70 p-1 rounded-2xl grid grid-cols-3 gap-1">
                {[
                  { id: 'walls', label: '壁の比較', sub: '税金 vs 社保', icon: Layers },
                  { id: 'jobs', label: 'バイト先・詳細', sub: `${jobs.length}件登録中`, icon: Settings2 },
                  { id: 'charts', label: 'グラフで見る', sub: '推移・内訳', icon: BarChart3 },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-2.5 px-2 sm:px-4 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition-all cursor-pointer ${
                        active
                          ? 'bg-white text-indigo-700 shadow-xs font-bold'
                          : 'text-slate-600 hover:text-slate-900 font-medium'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div className="text-center sm:text-left leading-tight">
                        <span className="text-xs sm:text-sm block">{tab.label}</span>
                        <span className="text-[10px] text-slate-400 hidden sm:block font-normal">
                          {tab.sub}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* ---------- TAB 1: 壁の比較（税金 vs 社会保険） ---------- */}
              {activeTab === 'walls' && (
                <div className="space-y-5">
                  {/* Section A: 税金の壁 */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                          <Landmark className="w-4 h-4 text-indigo-600" />
                          税金の壁（暦年 1〜12月・交通費は原則除く）
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          今年の累計 {formatYen(calc.ytd)}円 ＋ 残り{calc.months}ヶ月見込み ＝{' '}
                          <strong className="text-slate-700">{formatYen(calc.projectedTaxIncome)}円</strong>
                        </p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                        非課税通勤手当は除外
                      </span>
                    </div>

                    <div className="space-y-3">
                      {calc.taxResults.map((w) => (
                        <WallProgressCard
                          key={w.id}
                          wall={w}
                          isPrimary={w.id === primaryWall.id}
                          onSelect={() => setPrimaryWallId(w.id)}
                          months={calc.months}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Section B: 健康保険・社会保険の壁 */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                          <HeartPulse className="w-4 h-4 text-sky-600" />
                          健康保険・社会保険の壁（今後12ヶ月見込み・交通費含む）
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          現在の月収ペース {formatYen(calc.totalInsuranceMonthly)}円（交通費{' '}
                          {formatYen(calc.totalMonthlyTransport)}円込）× 12ヶ月 ＝{' '}
                          <strong className="text-slate-700">
                            {formatYen(calc.annualizedInsuranceIncome)}円
                          </strong>
                        </p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200/70">
                        交通費込み・年間見込み判定
                      </span>
                    </div>

                    <div className="space-y-3">
                      {calc.insuranceResults.map((w) => (
                        <WallProgressCard
                          key={w.id}
                          wall={w}
                          isPrimary={w.id === primaryWall.id}
                          onSelect={() => setPrimaryWallId(w.id)}
                          months={calc.months}
                        />
                      ))}
                    </div>

                    <p className="text-[11px] text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200/70 leading-relaxed">
                      {currentRule.notes.healthContract}
                    </p>

                    {/* 勤務先ごとの週20時間チェック */}
                    <div className="pt-2 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-indigo-600" />
                          勤務先ごとの「週20時間」社会保険加入チェック
                        </h4>
                        <span className="text-[11px] text-slate-500">※掛け持ち合算ではなく1社ごとに判定</span>
                      </div>

                      {calc.combinedOver20ButAllSingleUnder20 && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <p>
                            掛け持ち合計は <strong>週 {calc.totalWeeklyHoursCombined.toFixed(1)}時間</strong>{' '}
                            ですが、すべての勤務先が1社あたり週20時間未満のため、それだけで短時間労働者の社会保険加入要件を満たすわけではありません。
                          </p>
                        </div>
                      )}

                      <div className="space-y-2">
                        {calc.jobBreakdowns.map((job) => {
                          const wh = job.metrics.weeklyHours;
                          const isOver = wh >= currentRule.weeklySocialInsuranceLimit;
                          const isCaution = !isOver && wh >= currentRule.weeklySocialInsuranceCaution;
                          return (
                            <div
                              key={job.id}
                              className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
                                isOver
                                  ? studentType === 'daytime_student'
                                    ? 'bg-amber-50/70 border-amber-200'
                                    : 'bg-rose-50/80 border-rose-200'
                                  : isCaution
                                    ? 'bg-amber-50/50 border-amber-200/70'
                                    : 'bg-slate-50 border-slate-200/70'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: job.color }}
                                />
                                <span className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                                  {job.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold tabular-nums text-slate-700">
                                  週 {wh.toFixed(1)}時間
                                </span>
                                <span
                                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                    isOver
                                      ? studentType === 'daytime_student'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-rose-100 text-rose-700'
                                      : isCaution
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-emerald-100 text-emerald-700'
                                  }`}
                                >
                                  {isOver
                                    ? studentType === 'daytime_student'
                                      ? '週20h超（昼間学生は原則対象外）'
                                      : '週20h超（加入要件に要注意）'
                                    : isCaution
                                      ? '週20hに近い'
                                      : '週20h未満'}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200/70 text-[11px] text-indigo-900 space-y-1 leading-relaxed">
                        <p>{currentRule.notes.wageRequirement}</p>
                        <p className="font-medium text-indigo-800">{currentRule.notes.daytimeStudent}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ---------- TAB 2: バイト先・詳細設定 ---------- */}
              {activeTab === 'jobs' && (
                <div className="space-y-5">
                  {/* プロフィール詳細設定 */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-indigo-600" />
                      基本プロフィール・累計設定
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">年齢区分</label>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { id: '19-22', label: '19〜22歳' },
                            { id: 'other', label: 'それ以外' },
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleAgeGroupChangeStep2(opt.id)}
                              className={`py-2 px-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer ${
                                ageGroup === opt.id
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">学生区分</label>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { id: 'daytime_student', label: '昼間学生' },
                            { id: 'other', label: '夜間・通信・他' },
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setStudentType(opt.id)}
                              className={`py-2 px-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer ${
                                studentType === opt.id
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1">
                          今年すでに稼いだ累計額（交通費除く・円）
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={10000}
                          value={ytdIncome}
                          onChange={(e) => setYtdIncome(Number(e.target.value))}
                          className="w-full px-3 py-2 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1">
                          今年の残り月数（1〜12ヶ月）
                        </label>
                        <select
                          value={remainingMonths}
                          onChange={(e) => setRemainingMonths(Number(e.target.value))}
                          className="w-full px-3 py-2 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
                        >
                          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                            <option key={m} value={m}>
                              残り {m}ヶ月
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* バイト・インターン先リスト */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-indigo-600" />
                        バイト・インターン先（掛け持ち・深夜・交通費）
                      </h3>
                      <button
                        type="button"
                        onClick={handleAddJob}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        バイト先を追加
                      </button>
                    </div>

                    {jobs.map((job) => {
                      const isExpanded = expandedJobId === job.id;
                      const m = calcJobMetrics(job);
                      const isOver20 = m.weeklyHours >= currentRule.weeklySocialInsuranceLimit;

                      return (
                        <div
                          key={job.id}
                          className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                            job.enabled ? 'border-slate-200/90 shadow-sm' : 'border-slate-200/60 opacity-60'
                          }`}
                        >
                          <div
                            onClick={() => setExpandedJobId(isExpanded ? null : job.id)}
                            className="p-4 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50/70 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={job.enabled}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  handleUpdateJob(job.id, 'enabled', e.target.checked);
                                }}
                                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer shrink-0"
                              />
                              <span
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{ backgroundColor: job.color }}
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="font-bold text-sm text-slate-900 truncate">{job.name}</h4>
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                      isOver20
                                        ? 'bg-rose-100 text-rose-700'
                                        : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    週 {m.weeklyHours.toFixed(1)}h
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  給与 {formatYen(m.taxableMonthly)}円/月 ＋ 交通費 {formatYen(m.transport)}円/月
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {jobs.length > 1 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteJob(job.id);
                                  }}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title="削除"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-slate-400" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-slate-400" />
                              )}
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="px-4 pb-5 pt-3 border-t border-slate-100 bg-slate-50/50 space-y-4">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                                    バイト先・インターン名
                                  </label>
                                  <input
                                    type="text"
                                    value={job.name}
                                    onChange={(e) => handleUpdateJob(job.id, 'name', e.target.value)}
                                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                                  />
                                </div>
                                <div>
                                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                                    時給（円）
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    step={10}
                                    value={job.hourlyWage}
                                    onChange={(e) =>
                                      handleUpdateJob(job.id, 'hourlyWage', Number(e.target.value))
                                    }
                                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                                  />
                                </div>
                              </div>

                              {/* 入力方式切替 */}
                              <div>
                                <label className="text-[11px] font-bold text-slate-600 block mb-1.5">
                                  シフトの入力方式
                                </label>
                                <div className="grid grid-cols-3 gap-1.5">
                                  {[
                                    { id: 'weekly_hours', label: '週◯時間' },
                                    { id: 'monthly_hours', label: '月◯時間' },
                                    { id: 'direct_monthly', label: '月収直接入力' },
                                  ].map((mode) => (
                                    <button
                                      key={mode.id}
                                      type="button"
                                      onClick={() => handleUpdateJob(job.id, 'inputMode', mode.id)}
                                      className={`py-1.5 px-2 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                                        job.inputMode === mode.id
                                          ? 'bg-indigo-600 text-white border-indigo-600'
                                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                      }`}
                                    >
                                      {mode.label}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {job.inputMode === 'weekly_hours' && (
                                  <div>
                                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                                      週の通常勤務時間 (h)
                                    </label>
                                    <input
                                      type="number"
                                      min={0}
                                      step={0.5}
                                      value={job.weeklyHoursInput}
                                      onChange={(e) =>
                                        handleUpdateJob(job.id, 'weeklyHoursInput', Number(e.target.value))
                                      }
                                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                                    />
                                  </div>
                                )}

                                {job.inputMode === 'monthly_hours' && (
                                  <div>
                                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                                      月の通常勤務時間 (h)
                                    </label>
                                    <input
                                      type="number"
                                      min={0}
                                      step={1}
                                      value={job.monthlyRegularHours}
                                      onChange={(e) =>
                                        handleUpdateJob(job.id, 'monthlyRegularHours', Number(e.target.value))
                                      }
                                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                                    />
                                  </div>
                                )}

                                {job.inputMode === 'direct_monthly' && (
                                  <div>
                                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                                      月額給与（交通費除く・円）
                                    </label>
                                    <input
                                      type="number"
                                      min={0}
                                      step={1000}
                                      value={job.directMonthlyPay}
                                      onChange={(e) =>
                                        handleUpdateJob(job.id, 'directMonthlyPay', Number(e.target.value))
                                      }
                                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                                    />
                                  </div>
                                )}

                                <div>
                                  <label className="text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                                    <Moon className="w-3 h-3 text-indigo-500" />
                                    月の深夜時間 1.25倍 (h)
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    step={1}
                                    value={job.nightHours}
                                    onChange={(e) =>
                                      handleUpdateJob(job.id, 'nightHours', Number(e.target.value))
                                    }
                                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                                  />
                                </div>

                                <div>
                                  <label className="text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                                    <Train className="w-3 h-3 text-sky-600" />
                                    月額交通費（円）
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    step={500}
                                    value={job.monthlyTransport}
                                    onChange={(e) =>
                                      handleUpdateJob(job.id, 'monthlyTransport', Number(e.target.value))
                                    }
                                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                                  />
                                  <p className="text-[10px] text-slate-500 mt-0.5">
                                    税金からは除外・健康保険に算入
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ---------- TAB 3: グラフで見る ---------- */}
              {activeTab === 'charts' && (
                <div className="space-y-5">
                  {/* 暦年累計推移グラフ（税金ベース） */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-indigo-600" />
                          今年の累計収入推移（1〜12月・税金ベース）
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          交通費を除いた暦年ペースの推移と税金の壁の比較
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-600">
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-xs bg-indigo-600 inline-block" />
                          過去分（均等割・推定）
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-xs bg-sky-400 inline-block" />
                          予測（これからの見込み）
                        </span>
                      </div>
                    </div>

                    <div className="h-[290px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={calc.chartData} margin={{ top: 16, right: 16, left: -4, bottom: 4 }}>
                          <defs>
                            <linearGradient id="pastGradV2" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
                              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.02} />
                            </linearGradient>
                            <linearGradient id="futureGradV2" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.22} />
                              <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                          <XAxis
                            dataKey="month"
                            tick={{ fontSize: 11, fill: '#64748b' }}
                            axisLine={{ stroke: '#cbd5e1' }}
                            tickLine={false}
                          />
                          <YAxis
                            domain={[0, yAxisMax]}
                            tickFormatter={(v) => `${v}万`}
                            tick={{ fontSize: 11, fill: '#64748b' }}
                            axisLine={false}
                            tickLine={false}
                            width={46}
                          />
                          <Tooltip
                            formatter={(value, name) => [
                              `${value} 万円`,
                              name === '過去分推定' ? '過去分（均等割・推定）' : '予測（これからの見込み）',
                            ]}
                            contentStyle={{
                              borderRadius: '12px',
                              border: '1px solid #e2e8f0',
                              fontSize: '12px',
                            }}
                          />
                          {applicableTaxWalls.map((w) => (
                            <ReferenceLine
                              key={w.id}
                              y={w.amount / 10000}
                              stroke={w.id === primaryWall.id ? '#e11d48' : '#94a3b8'}
                              strokeWidth={w.id === primaryWall.id ? 2 : 1.2}
                              strokeDasharray="5 4"
                              label={{
                                value: `${w.label} (${formatMan(w.amount)}万)`,
                                position: 'insideTopRight',
                                fill: w.id === primaryWall.id ? '#be123c' : '#64748b',
                                fontSize: 10,
                                fontWeight: 700,
                              }}
                            />
                          ))}
                          <Area
                            type="monotone"
                            dataKey="過去分推定"
                            name="過去分推定"
                            stroke="#4f46e5"
                            strokeWidth={2.5}
                            fill="url(#pastGradV2)"
                            connectNulls={false}
                          />
                          <Area
                            type="monotone"
                            dataKey="予測累計"
                            name="予測累計"
                            stroke="#0ea5e9"
                            strokeWidth={2.5}
                            strokeDasharray="5 5"
                            fill="url(#futureGradV2)"
                            connectNulls={false}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-3">
                      ※過去の月別推移は、今年の累計収入を過去月数で均等割した推定値です。
                    </p>
                  </div>

                  {/* バイト先別の月間収入内訳ドーナツチャート */}
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-4">
                      バイト先別の月間収入内訳（交通費込み）
                    </h3>
                    {calc.jobBreakdowns.length === 0 ? (
                      <p className="text-sm text-slate-500 text-center py-6">
                        有効なバイト先がありません。「バイト先・詳細」タブから有効にしてください。
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                        <div className="sm:col-span-5 h-[200px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={calc.jobBreakdowns}
                                dataKey={(d) => d.metrics.insuranceMonthly}
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={50}
                                outerRadius={78}
                                paddingAngle={3}
                              >
                                {calc.jobBreakdowns.map((entry) => (
                                  <Cell key={entry.id} fill={entry.color} stroke="none" />
                                ))}
                              </Pie>
                              <Tooltip
                                formatter={(val) => [`${formatYen(val)} 円/月`, '月間合計（交通費込）']}
                                contentStyle={{
                                  borderRadius: '10px',
                                  border: '1px solid #e2e8f0',
                                  fontSize: '12px',
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="sm:col-span-7 space-y-2.5">
                          {calc.jobBreakdowns.map((job) => {
                            const share =
                              calc.totalInsuranceMonthly > 0
                                ? Math.round((job.metrics.insuranceMonthly / calc.totalInsuranceMonthly) * 100)
                                : 0;
                            return (
                              <div
                                key={job.id}
                                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className="w-3 h-3 rounded-full shrink-0"
                                    style={{ backgroundColor: job.color }}
                                  />
                                  <div className="min-w-0">
                                    <p className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                                      {job.name}
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                      給与 {formatYen(job.metrics.taxableMonthly)}円 ＋ 交通費{' '}
                                      {formatYen(job.metrics.transport)}円
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right shrink-0 ml-2">
                                  <p className="font-bold text-xs sm:text-sm text-slate-900 tabular-nums">
                                    {formatYen(job.metrics.insuranceMonthly)}円
                                  </p>
                                  <p className="text-[11px] font-bold text-indigo-600">{share}%</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
            <PrCardSection remainingAmount={0} />
          </div>
        )}
        {/* ==================== SEO用 解説＆Q&Aセクション ==================== */}
        <section className="mt-10 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
              2026年最新ルール解説
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              大学生の「年収の壁・扶養」よくある質問（Q&A）
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              シミュレーション結果を見るうえで間違えやすいポイントをまとめました。
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                q: '19〜22歳の「150万円の壁」と「136万円の壁」の違いは？',
                a: '150万円の壁は「健康保険の扶養（今後1年間の見込み収入・交通費込み）」の基準です。一方、136万円の壁は「親の所得税上の扶養控除（暦年1〜12月・交通費除く）」に影響する目安です。判定期間も交通費の扱いも異なるため、本ツールでは2つを分けて計算しています。',
              },
              {
                q: '交通費は年収の壁に含まれますか？',
                a: '税金の壁（所得税・扶養控除）では、非課税限度額内の通勤手当は原則「含まれません」。ただし、健康保険の扶養判定では「原則含まれる」ため、交通費が高いバイト先ほど健康保険の150万円（または130万円）の壁に早く到達しやすくなります。',
              },
              {
                q: 'バイトを掛け持ちしている場合、週20時間の社会保険加入はどう判定されますか？',
                a: '掛け持ちの合計時間ではなく、「1社ごとの週の所定労働時間」で判定されます。合計で週20時間を超えていても、すべてのバイト先が1社あたり週20時間未満であれば、それだけで短時間労働者の社会保険加入対象になるわけではありません。',
              },
              {
                q: '昼間学生でも週20時間以上働くと社会保険に入りますか？',
                a: '昼間学生は原則として短時間労働者の社会保険加入要件（週20時間）の対象外です。ただし、休学中・夜間・通信課程の方や、通常の社員と同様の労働時間（所定労働時間の4分の3以上など）で働く場合は加入対象となることがあります。',
              },
              {
                q: '年末にシフトを増やしすぎて壁を超えそうなときはどうすればいい？',
                a: 'まずは本ツールの「来月あと＋◯時間シフトを増やしたら？」で影響を確認しましょう。特に12月支給分の給与が年内にカウントされるか（締め日・支払日）が重要なので、不安な場合はバイト先の給与明細と支払日を確認し、早めにシフトを調整するのがおすすめです。',
              },
            ].map((item, idx) => (
              <details
                key={idx}
                className="group bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 open:bg-indigo-50/30 open:border-indigo-200 transition-colors"
              >
                <summary className="font-bold text-sm text-slate-900 cursor-pointer list-none flex items-center justify-between gap-2">
                  <span className="flex items-start gap-2">
                    <span className="text-indigo-600 font-extrabold shrink-0">Q.</span>
                    <span>{item.q}</span>
                  </span>
                  <span className="text-slate-400 text-xs shrink-0 group-open:rotate-180 transition-transform">
                    ▼
                  </span>
                </summary>
                <p className="mt-2.5 pt-2.5 border-t border-slate-200/60 text-xs sm:text-sm text-slate-600 leading-relaxed pl-6">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* ==================== フッター（出典・免責） ==================== */}
        <footer className="mt-10 bg-slate-100/90 border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600 flex items-start gap-3">
          <Info className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
          <div className="space-y-1 leading-relaxed">
            <p className="font-bold text-slate-700">
              適用ルール：{currentRule.label} ／ {currentRule.lastUpdated} ／ 出典：{currentRule.sources}
            </p>
            <p>
              本ツールは概算シミュレーションです。実際の所得税・扶養控除・健康保険の扶養認定および社会保険の加入判定は、勤務先・親の勤務先・ご加入の健康保険組合（協会けんぽ等）へ必ずご確認ください。
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}

// 壁ごとのプログレスカードコンポーネント
function WallProgressCard({ wall, isPrimary, onSelect, months }) {
  const isOver = wall.status === 'over';
  const isCaution = wall.status === 'caution';

  return (
    <div
      onClick={onSelect}
      className={`p-4 rounded-xl border transition-all cursor-pointer ${
        isPrimary
          ? 'border-indigo-400 bg-indigo-50/40 ring-2 ring-indigo-500/10'
          : 'border-slate-200/80 hover:border-slate-300 bg-white'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 mb-1.5">
        <div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-sm text-slate-900">{wall.label}</span>
            <span className="text-xs font-semibold text-slate-500">
              （{formatMan(wall.amount)}万円{wall.basis === 'insurance' ? '未満' : ''}）
            </span>
            {isPrimary && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-600 text-white">
                基準に設定中
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">{wall.shortDesc}</p>
        </div>

        <span
          className={`text-xs font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap ${
            isOver
              ? 'bg-rose-100 text-rose-700'
              : isCaution
                ? 'bg-amber-100 text-amber-800'
                : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {isOver ? `${formatYen(Math.abs(wall.diff))}円 超過` : `あと ${formatYen(wall.diff)}円`}
        </span>
      </div>

      {/* プログレスバー */}
      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden relative my-2.5">
        <div
          className={`absolute top-0 left-0 h-full rounded-full transition-all duration-500 ${
            isOver ? 'bg-rose-400' : isCaution ? 'bg-amber-400' : 'bg-emerald-400'
          }`}
          style={{ width: `${wall.progressPct}%` }}
        />
        {wall.basis === 'tax' && (
          <div
            className={`absolute top-0 left-0 h-full rounded-full transition-all duration-500 ${
              isOver ? 'bg-rose-600' : isCaution ? 'bg-amber-600' : 'bg-emerald-600'
            }`}
            style={{ width: `${wall.ytdPct}%` }}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
        <span>
          {wall.basis === 'insurance' ? (
            <>年間見込みペース：{formatMan(wall.currentValue)}万円</>
          ) : (
            <>今年の着地見込み：{formatMan(wall.currentValue)}万円</>
          )}
        </span>
        <span className="font-semibold text-indigo-700">
          {wall.basis === 'insurance'
            ? `目安：月${formatYen(wall.safeMonthlyTotal)}円未満 / 週${wall.safeWeeklyHours.toFixed(1)}h`
            : `残り${months}ヶ月上限：月${formatYen(wall.safeMonthlyLimit)}円 / 週${wall.safeWeeklyHours.toFixed(1)}h`}
        </span>
      </div>
    </div>
  );
}