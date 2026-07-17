import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, Disc, AlertTriangle, Cpu, Wrench, Shield, ShoppingBag, Calendar, CheckCircle2, ChevronRight, Volume2 } from "lucide-react";
import { DiagnosisResult, CodeTranslationResult, VehicleType } from "../types";

interface AIDiagnosisProps {
  onAddAppointment: (serviceType: string, vehicleModel: string, vehicleType: VehicleType) => void;
  onOrderParts: (parts: string[]) => void;
}

export default function AIDiagnosis({ onAddAppointment, onOrderParts }: AIDiagnosisProps) {
  const [activeTab, setActiveTab] = useState<"acoustic" | "obd">("acoustic");
  
  // Acoustic State
  const [carModel, setCarModel] = useState("تويوتا كامري 2022");
  const [fuelType, setFuelType] = useState<VehicleType>("gasoline");
  const [selectedSound, setSelectedSound] = useState("engine_knocking");
  const [customNotes, setCustomNotes] = useState("");
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [isPlayingSound, setIsPlayingSound] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisResult | null>(null);
  const [audioProgress, setAudioProgress] = useState(0);

  // OBD Code State
  const [obdCode, setObdCode] = useState("P0300");
  const [isTranslatingCode, setIsTranslatingCode] = useState(false);
  const [codeResult, setCodeResult] = useState<CodeTranslationResult | null>(null);

  // Sound presets with Arabic labels
  const soundPresets = [
    { id: "engine_knocking", label: "طقطقة المحرك المعدنية (Engine Knock)", type: "gasoline" },
    { id: "wheel_squeaking", label: "صفير فرملة العجلات (Wheel Squeak)", type: "all" },
    { id: "belt_shrieking", label: "صرير سير الماكينة (Belt Squeal)", type: "gasoline" },
    { id: "exhaust_roaring", label: "هدير تسريب العادم (Exhaust Leak)", type: "all" },
  ];

  // OBD common codes list
  const commonObdCodes = [
    { code: "P0300", desc: "تقطيع عشوائي بالاحتراق (Random Misfire)" },
    { code: "P0171", desc: "خليط وقود فقير بالهواء (System Too Lean)" },
    { code: "P0420", desc: "ضعف كفاءة دبة التلوث (Catalyst Inefficient)" },
    { code: "P0301", desc: "توقف احتراق السلندر الأول (Cylinder 1 Misfire)" },
  ];

  // Handle acoustic sound play simulation
  const audioInterval = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    if (isPlayingSound) {
      audioInterval.current = setInterval(() => {
        setAudioProgress((prev) => {
          if (prev >= 100) {
            setIsPlayingSound(false);
            return 0;
          }
          return prev + 5;
        });
      }, 150);
    } else {
      if (audioInterval.current) {
        clearInterval(audioInterval.current);
      }
    }
    return () => {
      if (audioInterval.current) clearInterval(audioInterval.current);
    };
  }, [isPlayingSound]);

  const toggleSoundPlay = () => {
    setIsPlayingSound(!isPlayingSound);
    if (!isPlayingSound) {
      setAudioProgress(0);
    }
  };

  // Acoustic AI diagnosis caller
  const handleAcousticDiagnosis = async () => {
    setIsDiagnosing(true);
    setDiagnosisResult(null);
    try {
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          soundType: selectedSound,
          carModel,
          fuelType,
          customNotes
        })
      });
      const data = await response.json();
      setDiagnosisResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsDiagnosing(false);
    }
  };

  // OBD translation caller
  const handleCodeTranslation = async (codeToTranslate?: string) => {
    const codeVal = codeToTranslate || obdCode;
    if (codeToTranslate) {
      setObdCode(codeToTranslate);
    }
    setIsTranslatingCode(true);
    setCodeResult(null);
    try {
      const response = await fetch("/api/translate-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: codeVal,
          carModel
        })
      });
      const data = await response.json();
      setCodeResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTranslatingCode(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden mb-12" id="ai-diagnosis-section">
      {/* Tab Switcher */}
      <div className="flex border-b border-slate-100 bg-slate-50/50 p-2 gap-2">
        <button
          onClick={() => setActiveTab("acoustic")}
          className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
            activeTab === "acoustic"
              ? "bg-amber-600 text-white shadow-md shadow-amber-600/15"
              : "text-slate-600 hover:bg-slate-100/70"
          }`}
        >
          <Volume2 className="w-5 h-5" />
          <span>التشخيص السمعي بالذكاء الاصطناعي</span>
        </button>
        <button
          onClick={() => setActiveTab("obd")}
          className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
            activeTab === "obd"
              ? "bg-slate-900 text-white shadow-md shadow-slate-900/15"
              : "text-slate-600 hover:bg-slate-100/70"
          }`}
        >
          <Cpu className="w-5 h-5" />
          <span>مترجم أكواد الأعطال OBD-II</span>
        </button>
      </div>

      <div className="p-6 md:p-8">
        {activeTab === "acoustic" ? (
          <div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Side: Parameters Inputs */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">معلومات المركبة</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">طراز وموديل السيارة</label>
                      <input
                        type="text"
                        value={carModel}
                        onChange={(e) => setCarModel(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition"
                        placeholder="مثال: تويوتا هيلوكس 2020، هيونداي سوناتا"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">نوع المحرك / الطاقة</label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: "gasoline", label: "بنزين" },
                          { id: "diesel", label: "ديزل" },
                          { id: "hybrid", label: "هجين (Hybrid)" },
                          { id: "electric", label: "كهربائي بالكامل" },
                        ].map((type) => (
                          <button
                            key={type.id}
                            type="button"
                            onClick={() => setFuelType(type.id as VehicleType)}
                            className={`py-2 px-3 rounded-lg text-xs font-semibold border transition ${
                              fuelType === type.id
                                ? "bg-amber-50 border-amber-300 text-amber-700"
                                : "border-slate-200 text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            {type.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">أصوات الأعطال المسجلة</h3>
                  <p className="text-xs text-slate-400 mb-3">حدد أحد أصوات المحرك أو العجلات الشائعة للمعاينة والتحليل الفوري بالذكاء الاصطناعي</p>
                  
                  <div className="space-y-2">
                    {soundPresets.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setSelectedSound(preset.id);
                          setIsPlayingSound(false);
                          setAudioProgress(0);
                        }}
                        className={`w-full p-3 rounded-xl border text-right transition flex items-center justify-between ${
                          selectedSound === preset.id
                            ? "bg-slate-900 text-white border-slate-900"
                            : "border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-sm font-medium">{preset.label}</span>
                        <Disc className={`w-4 h-4 ${selectedSound === preset.id ? "animate-spin text-amber-400" : "text-slate-400"}`} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Simulated Audio Tape Controls */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">مشغل محاكاة الصوت</span>
                    <span className="text-xs font-mono text-slate-500">{isPlayingSound ? `${audioProgress}%` : "جاهز لبث الصوت"}</span>
                  </div>
                  
                  {/* Dynamic waveform visualizer */}
                  <div className="h-12 flex items-end justify-center gap-1.5 px-2 bg-slate-950 rounded-xl overflow-hidden relative">
                    <div className="absolute inset-0 bg-radial-gradient from-transparent to-black/30 pointer-events-none" />
                    {Array.from({ length: 24 }).map((_, i) => {
                      const heights = isPlayingSound 
                        ? [30, 80, 50, 95, 40, 70, 85, 20, 60, 45, 90, 75, 35, 80, 55, 95, 42, 68, 88, 25, 63, 49, 92, 70]
                        : [20, 15, 10, 15, 20, 15, 10, 15, 20, 15, 10, 15, 20, 15, 10, 15, 20, 15, 10, 15, 20, 15, 10, 15];
                      
                      const height = heights[i % heights.length];
                      const activeHeight = isPlayingSound ? Math.random() * 80 + 20 : height;

                      return (
                        <div
                          key={i}
                          style={{ height: `${isPlayingSound ? activeHeight : height}%` }}
                          className={`w-1.5 rounded-t-sm transition-all duration-150 ${
                            isPlayingSound ? "bg-amber-400" : "bg-slate-700"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={toggleSoundPlay}
                      className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      {isPlayingSound ? (
                        <>
                          <Pause className="w-3.5 h-3.5 text-amber-400" />
                          <span>إيقاف مؤقت</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 text-amber-400" />
                          <span>استماع لعينة الصوت</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">ملاحظات إضافية حول سلوك السيارة</label>
                  <textarea
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    rows={2}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition text-sm"
                    placeholder="مثال: يزداد الصوت عند الالتفاف لليمين، أو تظهر رجفة خفيفة في المقود..."
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAcousticDiagnosis}
                  disabled={isDiagnosing}
                  className="w-full py-4 bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 text-white font-bold rounded-2xl transition duration-300 shadow-lg shadow-amber-600/20 flex items-center justify-center gap-3 text-base"
                >
                  {isDiagnosing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>جاري إرسال عينة الصوت والتحليل بالذكاء الاصطناعي...</span>
                    </>
                  ) : (
                    <>
                      <Cpu className="w-5 h-5" />
                      <span>بدء التشخيص الصوتي الفوري بالذكاء الاصطناعي</span>
                    </>
                  )}
                </button>
              </div>

              {/* Right Side: Analysis Display */}
              <div className="lg:col-span-7 bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col justify-between">
                {isDiagnosing ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-20 text-center space-y-4">
                    <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center animate-bounce">
                      <Cpu className="w-8 h-8 text-amber-600 animate-spin" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-800">جاري معالجة الموجات الصوتية لتردد المحرك...</h4>
                      <p className="text-slate-500 text-sm max-w-sm mt-1">يقوم نموذج الذكاء الاصطناعي بمطابقة الطيف الصوتي مع مئات المشاكل المسجلة في المملكة وهندسة حلولها.</p>
                    </div>
                    <div className="w-48 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 animate-infinite-loading rounded-full" style={{ width: "60%" }} />
                    </div>
                  </div>
                ) : diagnosisResult ? (
                  <div className="space-y-6">
                    {/* Diagnostic Result Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xl font-bold text-slate-800">تقرير التشخيص الذكي المعتمد</h4>
                          {diagnosisResult.isSimulated && (
                            <span className="text-[10px] bg-slate-200 text-slate-600 font-bold px-1.5 py-0.5 rounded-md">محاكاة غير متصلة</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-1">رقم التقرير الآلي: #AI-{Math.floor(Math.random() * 90000) + 10000}</p>
                      </div>
                      
                      {/* Severity Flag */}
                      <div className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto ${
                        diagnosisResult.severity === "Critical" 
                          ? "bg-rose-50 text-rose-700 border border-rose-200" 
                          : diagnosisResult.severity === "Warning" 
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      }`}>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>
                          {diagnosisResult.severity === "Critical" ? "خطير - إصلاح فوري" : 
                           diagnosisResult.severity === "Warning" ? "تحذير - يحتاج مراجعة" : "عادي / تصفية قريبة"}
                        </span>
                      </div>
                    </div>

                    {/* Acoustic Wave Description */}
                    <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100">
                      <h5 className="text-xs font-bold text-amber-800 mb-1 flex items-center gap-1">
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>التحليل السمعي للموجة الترددية:</span>
                      </h5>
                      <p className="text-sm text-slate-700 leading-relaxed">{diagnosisResult.soundAnalysis}</p>
                    </div>

                    {/* The 3 Audiences Tabbed Box */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                      <div className="bg-slate-100 px-4 py-2 text-xs font-bold text-slate-500 flex items-center gap-1 border-b border-slate-200">
                        <Cpu className="w-3.5 h-3.5" />
                        <span>ترجمة الأعطال المتكاملة لثلاث جهات:</span>
                      </div>
                      
                      <div className="divide-y divide-slate-100">
                        {/* 1. System Language */}
                        <div className="p-4 space-y-1">
                          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                            <span className="w-2 h-2 rounded-full bg-slate-900" />
                            🖥️ لغة النظام وقراءة الكمبيوتر (System Language):
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed pr-4">{diagnosisResult.systemDetails}</p>
                        </div>

                        {/* 2. Mechanic Language */}
                        <div className="p-4 space-y-1 bg-slate-50/30">
                          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                            <span className="w-2 h-2 rounded-full bg-amber-600" />
                            🔧 لغة فني الصيانة وخطوات الفحص (Mechanic Guide):
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed pr-4">{diagnosisResult.mechanicInstructions}</p>
                        </div>

                        {/* 3. Car Owner Language */}
                        <div className="p-4 space-y-1">
                          <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                            <span className="w-2 h-2 rounded-full bg-emerald-600" />
                            👤 لغة صاحب السيارة بلغة بسيطة (Owner Friendly):
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed pr-4">{diagnosisResult.ownerExplanation}</p>
                        </div>
                      </div>
                    </div>

                    {/* Key Diagnostic Info Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
                        <div className="p-2.5 bg-amber-100 rounded-lg text-amber-700">
                          <Wrench className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400">التكلفة التقديرية للإصلاح</p>
                          <p className="text-base font-bold text-slate-800">{diagnosisResult.estimatedCost} ريال سعودي</p>
                        </div>
                      </div>

                      <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
                        <div className="p-2.5 bg-emerald-100 rounded-lg text-emerald-700">
                          <Shield className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400">الوقت التقديري والضمان</p>
                          <p className="text-xs font-bold text-slate-800">{diagnosisResult.estimatedTime} / ضمان معتمد</p>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-200">
                      <button
                        onClick={() => onOrderParts(diagnosisResult.requiredParts)}
                        className="flex-1 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition flex items-center justify-center gap-2"
                      >
                        <ShoppingBag className="w-4 h-4 text-amber-400" />
                        <span>اطلب قطع الغيار مباشرة ({diagnosisResult.requiredParts.length} قطع)</span>
                      </button>
                      <button
                        onClick={() => onAddAppointment("فحص وصيانة صوت محرك", carModel, fuelType)}
                        className="flex-1 py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition flex items-center justify-center gap-2"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>احجز موعد الصيانة فوراً</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center py-24 text-center space-y-4">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                      <Volume2 className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-700">بانتظار التقاط أو بث صوت محرك السيارة</h4>
                      <p className="text-slate-400 text-xs max-w-xs mt-1">اختر إحدى عينات أصوات العطل من لوحة التحكم واضغط على زر البدء لكي يعمل تشخيص الذكاء الاصطناعي.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div>
            {/* OBD Tab Content */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: OBD Code Form */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">إدخال كود العطل يدوياً</h3>
                  <p className="text-xs text-slate-400 mb-3">إذا قمت بفحص سيارتك بجهاز OBD-II الصغير، الصق الكود هنا لترجمته فوراً إلى لغة مفهومة.</p>
                  
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={obdCode}
                        onChange={(e) => setObdCode(e.target.value.toUpperCase())}
                        maxLength={5}
                        className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-800 focus:ring-2 focus:ring-slate-900/20 focus:border-slate-950 outline-none transition uppercase text-center font-mono text-lg font-bold tracking-widest"
                        placeholder="P0300"
                      />
                      <button
                        onClick={() => handleCodeTranslation()}
                        disabled={isTranslatingCode || !obdCode}
                        className="px-6 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-500 text-white font-bold rounded-xl text-xs transition"
                      >
                        {isTranslatingCode ? "جاري الترجمة..." : "ترجمة الكود"}
                      </button>
                    </div>

                    <div>
                      <span className="block text-xs font-bold text-slate-400 mb-2">أكواد شائعة الاستخدام في المملكة للتجربة:</span>
                      <div className="grid grid-cols-1 gap-2">
                        {commonObdCodes.map((c) => (
                          <button
                            key={c.code}
                            onClick={() => handleCodeTranslation(c.code)}
                            className="p-3 text-right bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/60 transition flex items-center justify-between"
                          >
                            <span className="font-mono font-bold text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">{c.code}</span>
                            <span className="text-xs text-slate-600 truncate mr-2">{c.desc}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 text-xs leading-relaxed space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-amber-400">
                    <Cpu className="w-4 h-4 animate-pulse" />
                    <span>ربط ذكي للأكواد</span>
                  </div>
                  <p>يقوم النظام بالبحث في قواعد بيانات الصيانة الدولية بالإضافة لقاعدة بيانات الورش المعتمدة في الرياض وجدة، لتقدير سعر وتوافر قطع الغيار بدقة مبهرة.</p>
                </div>
              </div>

              {/* Right Column: OBD Translation Display */}
              <div className="lg:col-span-7 bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col justify-between">
                {isTranslatingCode ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-20 text-center space-y-4">
                    <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center text-slate-700 animate-spin">
                      <Cpu className="w-8 h-8 text-slate-900" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-800">جاري الاستعلام عن كود العطل...</h4>
                      <p className="text-xs text-slate-400 max-w-sm mt-1">يتصل النظام بمحرك التشخيص الذكي الخاص بـ الورشة الذكية لاستخراج لغة النظام ولغة الفني ولغة المالك للسيارة.</p>
                    </div>
                  </div>
                ) : codeResult ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-lg text-white bg-slate-900 px-3 py-1 rounded-xl tracking-widest">{codeResult.code}</span>
                          <h4 className="text-base font-bold text-slate-800">ترجمة وفك شفرة الكود الفوري</h4>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">تحديد المكونات المتأثرة بدقة 99.8% بالذكاء الاصطناعي</p>
                      </div>
                      
                      <div className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                        codeResult.severity === "Critical" 
                          ? "bg-rose-50 text-rose-700 border border-rose-200" 
                          : codeResult.severity === "Warning" 
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      }`}>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>
                          {codeResult.severity === "Critical" ? "خطير" : 
                           codeResult.severity === "Warning" ? "تحذير" : "اعتيادي"}
                        </span>
                      </div>
                    </div>

                    {/* Integrated 3 view boxes */}
                    <div className="space-y-4">
                      {/* View 1: System */}
                      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <h5 className="text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-slate-900" />
                          <span>🖥️ لغة النظام وقراءة الكمبيوتر والبروتوكول:</span>
                        </h5>
                        <p className="text-xs text-slate-600 leading-relaxed pl-2">{codeResult.systemDescription}</p>
                      </div>

                      {/* View 2: Mechanic */}
                      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <h5 className="text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-600" />
                          <span>🔧 لغة فني الصيانة وخطوات المعاينة في الورشة:</span>
                        </h5>
                        <p className="text-xs text-slate-600 leading-relaxed pl-2">{codeResult.mechanicGuide}</p>
                      </div>

                      {/* View 3: Owner */}
                      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <h5 className="text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-600" />
                          <span>👤 لغة صاحب السيارة بلغة مبسطة ومريحة:</span>
                        </h5>
                        <p className="text-xs text-slate-600 leading-relaxed pl-2">{codeResult.ownerExplanation}</p>
                      </div>
                    </div>

                    {/* Pricing estimation */}
                    <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-400">التكلفة المتوقعة للإصلاح الشامل</span>
                        <p className="text-lg font-bold text-slate-800 mt-0.5">{codeResult.estimatedCost} ريال سعودي</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-slate-400">قطع الغيار اللازمة</span>
                        <p className="text-xs font-bold text-amber-700 mt-0.5">{codeResult.requiredParts.join(" + ")}</p>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-200">
                      <button
                        onClick={() => onOrderParts(codeResult.requiredParts)}
                        className="flex-1 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition flex items-center justify-center gap-2"
                      >
                        <ShoppingBag className="w-4 h-4 text-amber-400" />
                        <span>اطلب قطع الغيار اللازمة مباشرة</span>
                      </button>
                      <button
                        onClick={() => onAddAppointment(`إصلاح كود العطل ${codeResult.code}`, carModel, fuelType)}
                        className="flex-1 py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition flex items-center justify-center gap-2"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>احجز موعد الصيانة فوراً</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center py-24 text-center space-y-4">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                      <Cpu className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-700">بانتظار إدخال كود OBD-II للترجمة</h4>
                      <p className="text-slate-400 text-xs max-w-xs mt-1">اكتب الكود يدوياً أو حدد كوداً من قائمة الأكواد الشائعة لرؤية ترجمة الذكاء الاصطناعي لثلاثة أطراف.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
