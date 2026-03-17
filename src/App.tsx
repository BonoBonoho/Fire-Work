import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, 
  Map as MapIcon, 
  PlusCircle, 
  BookOpen, 
  ShieldCheck, 
  Navigation, 
  Camera, 
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Users,
  Building2,
  PhoneCall
} from 'lucide-react';
import { generateFireManual } from './services/geminiService';
import FireMap from './components/FireMap';

// --- Types ---
type Tab = 'home' | 'map' | 'report' | 'guide' | 'partners';

interface FireIncident {
  id: string;
  location: string;
  type: string;
  status: 'active' | 'recovering' | 'completed';
  timestamp: string;
  lat: number;
  lng: number;
}

// --- Mock Data ---
const MOCK_INCIDENTS: FireIncident[] = [
  { id: '1', location: '서울특별시 강남구 역삼동', type: '주택 화재', status: 'recovering', timestamp: '2026-03-14 14:20', lat: 37.4979, lng: 127.0276 },
  { id: '2', location: '경기도 성남시 분당구', type: '상가 화재', status: 'active', timestamp: '2026-03-15 09:10', lat: 37.3827, lng: 127.1189 },
  { id: '3', location: '서울특별시 마포구 연남동', type: '음식점 화재', status: 'completed', timestamp: '2026-03-10 18:45', lat: 37.5618, lng: 126.9235 },
];

const PARTNERS = [
  { name: '와이블 화재복구', category: '청소/복구', location: '서울 전역', rating: 4.9 },
  { name: '우성산업환경', category: '폐기물 처리', location: '경기/인천', rating: 4.7 },
  { name: '현명손해사정', category: '손해사정', location: '전국', rating: 4.8 },
  { name: '태건 인테리어', category: '인테리어', location: '서울/경기', rating: 4.6 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [manual, setManual] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportData, setReportData] = useState({ type: '', location: '' });
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);

  const handleGenerateManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportData.type || !reportData.location) return;
    
    setIsGenerating(true);
    const result = await generateFireManual(reportData.type, reportData.location);
    setManual(result || '');
    setIsGenerating(false);
    setActiveTab('guide');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-brand-navy/5 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setActiveTab('home')}
          >
            <div className="bg-brand-orange p-2 rounded-lg shadow-lg">
              <Flame className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight text-brand-navy">Fire Walk</span>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <NavButton active={activeTab === 'map'} onClick={() => setActiveTab('map')} icon={<MapIcon size={18} />} label="화재 맵" />
            <NavButton active={activeTab === 'report'} onClick={() => setActiveTab('report')} icon={<PlusCircle size={18} />} label="제보하기" />
            <NavButton active={activeTab === 'guide'} onClick={() => setActiveTab('guide')} icon={<BookOpen size={18} />} label="AI 매뉴얼" />
            <NavButton active={activeTab === 'partners'} onClick={() => setActiveTab('partners')} icon={<Users size={18} />} label="파트너사" />
          </div>

          <button className="md:hidden p-2 text-brand-navy">
            <Navigation size={24} />
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              {/* Hero */}
              <section className="text-center space-y-6 py-12">
                <motion.h1 
                  className="text-5xl md:text-7xl font-extrabold tracking-tighter leading-tight"
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                >
                  화재 이후의 <span className="text-brand-orange">모든 과정</span>을<br />연결합니다
                </motion.h1>
                <p className="text-lg text-brand-navy/60 max-w-2xl mx-auto">
                  LBS 기술 기반 실시간 화재 정보 수집부터<br />
                  AI 맞춤형 대응 매뉴얼, 전문 복구 업체 매칭까지 한 번에 해결하세요.
                </p>
                <div className="flex flex-wrap justify-center gap-4 pt-4">
                  <button onClick={() => setActiveTab('report')} className="btn-primary flex items-center gap-2">
                    <PlusCircle size={20} /> 화재 제보하고 리워드 받기
                  </button>
                  <button onClick={() => setActiveTab('map')} className="btn-secondary flex items-center gap-2">
                    <MapIcon size={20} /> 실시간 화재 현황 보기
                  </button>
                </div>
              </section>

              {/* Stats/Features */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FeatureCard 
                  icon={<ShieldCheck className="text-brand-orange" />}
                  title="신속한 초기 대응"
                  desc="화재 발생 즉시 AI가 생성하는 맞춤형 대응 매뉴얼로 피해를 최소화합니다."
                />
                <FeatureCard 
                  icon={<Building2 className="text-brand-orange" />}
                  title="검증된 복구 네트워크"
                  desc="청소, 인테리어, 폐기물 처리 등 엄선된 파트너사를 즉시 연결해 드립니다."
                />
                <FeatureCard 
                  icon={<Navigation className="text-brand-orange" />}
                  title="LBS 기반 실시간 제보"
                  desc="시민들의 자발적인 참여로 가장 빠르고 정확한 화재 데이터를 확보합니다."
                />
              </div>
            </motion.div>
          )}

          {activeTab === 'map' && (
            <motion.div 
              key="map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">실시간 화재 현황</h2>
                <div className="flex gap-2">
                  <span className="flex items-center gap-1 text-xs font-medium bg-red-100 text-red-600 px-2 py-1 rounded-full">
                    <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" /> 실시간 발생
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 glass-card h-[500px] relative overflow-hidden">
                  <FireMap
                    incidents={MOCK_INCIDENTS}
                    selectedId={selectedIncidentId}
                    onSelect={setSelectedIncidentId}
                  />
                </div>
                
                <div className="space-y-4 overflow-y-auto max-h-[500px]">
                  {MOCK_INCIDENTS.map(incident => (
                    <div
                      key={incident.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedIncidentId(incident.id)}
                      onKeyDown={(e) => e.key === 'Enter' && setSelectedIncidentId(incident.id)}
                      className={`glass-card p-4 hover:border-brand-orange/30 transition-colors cursor-pointer ${
                        selectedIncidentId === incident.id ? 'ring-2 ring-brand-orange border-brand-orange' : ''
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          incident.status === 'active' ? 'bg-red-500 text-white' : 
                          incident.status === 'recovering' ? 'bg-blue-500 text-white' : 'bg-green-500 text-white'
                        }`}>
                          {incident.status === 'active' ? '화재 중' : incident.status === 'recovering' ? '복구 중' : '복구 완료'}
                        </span>
                        <span className="text-xs text-brand-navy/40">{incident.timestamp}</span>
                      </div>
                      <h3 className="font-bold text-lg">{incident.type}</h3>
                      <p className="text-sm text-brand-navy/60 flex items-center gap-1 mt-1">
                        <Navigation size={14} /> {incident.location}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'report' && (
            <motion.div 
              key="report"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-2xl mx-auto"
            >
              <div className="glass-card p-8 space-y-8">
                <div className="text-center space-y-2">
                  <div className="bg-brand-orange/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                    <Camera className="text-brand-orange" size={32} />
                  </div>
                  <h2 className="text-3xl font-bold">화재 제보하기</h2>
                  <p className="text-brand-navy/60">정확한 정보를 제보하고 리워드 포인트를 받으세요.</p>
                </div>

                <form onSubmit={handleGenerateManual} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold uppercase tracking-wider text-brand-navy/40">화재 유형</label>
                    <select 
                      className="w-full bg-brand-gray border-none rounded-xl p-4 focus:ring-2 focus:ring-brand-orange outline-none"
                      value={reportData.type}
                      onChange={(e) => setReportData({...reportData, type: e.target.value})}
                      required
                    >
                      <option value="">유형을 선택하세요</option>
                      <option value="주택 화재">주택 화재</option>
                      <option value="음식점 화재">음식점 화재</option>
                      <option value="상가/사무실 화재">상가/사무실 화재</option>
                      <option value="공장/창고 화재">공장/창고 화재</option>
                      <option value="전기 화재">전기 화재</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold uppercase tracking-wider text-brand-navy/40">발생 위치</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        placeholder="주소를 입력하거나 지도를 클릭하세요"
                        className="w-full bg-brand-gray border-none rounded-xl p-4 pl-12 focus:ring-2 focus:ring-brand-orange outline-none"
                        value={reportData.location}
                        onChange={(e) => setReportData({...reportData, location: e.target.value})}
                        required
                      />
                      <Navigation className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-navy/20" size={20} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="border-2 border-dashed border-brand-navy/10 rounded-xl p-8 flex flex-col items-center justify-center gap-2 text-brand-navy/40 hover:border-brand-orange/40 hover:text-brand-orange transition-colors cursor-pointer">
                      <Camera size={24} />
                      <span className="text-xs font-bold">사진 첨부</span>
                    </div>
                    <div className="border-2 border-dashed border-brand-navy/10 rounded-xl p-8 flex flex-col items-center justify-center gap-2 text-brand-navy/40 hover:border-brand-orange/40 hover:text-brand-orange transition-colors cursor-pointer">
                      <AlertTriangle size={24} />
                      <span className="text-xs font-bold">피해 규모</span>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isGenerating}
                    className="w-full btn-primary py-4 text-lg disabled:opacity-50"
                  >
                    {isGenerating ? 'AI 매뉴얼 생성 중...' : '제보 완료 및 매뉴얼 받기'}
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {activeTab === 'guide' && (
            <motion.div 
              key="guide"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold flex items-center gap-3">
                  <BookOpen className="text-brand-orange" /> 화재 대응 매뉴얼
                </h2>
                <button className="text-brand-orange font-bold text-sm flex items-center gap-1">
                  PDF 다운로드 <ChevronRight size={16} />
                </button>
              </div>

              {manual ? (
                <div className="glass-card p-8 prose prose-orange max-w-none">
                  <div className="whitespace-pre-wrap leading-relaxed text-brand-navy/80">
                    {manual}
                  </div>
                </div>
              ) : (
                <div className="glass-card p-12 text-center space-y-4">
                  <BookOpen size={48} className="mx-auto text-brand-navy/10" />
                  <p className="text-brand-navy/40 font-medium">제보 완료 후 AI가 생성한 맞춤형 매뉴얼이 이곳에 표시됩니다.</p>
                  <button onClick={() => setActiveTab('report')} className="btn-secondary">제보하러 가기</button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-brand-navy text-white p-6 rounded-2xl space-y-4">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <PhoneCall className="text-brand-orange" /> 긴급 연락처
                  </h3>
                  <div className="space-y-2 text-sm opacity-80">
                    <div className="flex justify-between"><span>화재 신고</span><span className="font-bold">119</span></div>
                    <div className="flex justify-between"><span>범죄 신고</span><span className="font-bold">112</span></div>
                    <div className="flex justify-between"><span>재난 안내</span><span className="font-bold">02-120</span></div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-brand-navy/5 space-y-4 shadow-sm">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <CheckCircle2 className="text-green-500" /> 필수 체크리스트
                  </h3>
                  <ul className="text-sm space-y-2 text-brand-navy/60">
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-brand-orange rounded-full" /> 현장 사진 및 영상 확보</li>
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-brand-orange rounded-full" /> 소방서 화재증명원 발급</li>
                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-brand-orange rounded-full" /> 보험사 사고 접수</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'partners' && (
            <motion.div 
              key="partners"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-4xl font-bold">전문 복구 파트너</h2>
                <p className="text-brand-navy/60">Fire Walk가 검증한 분야별 최고의 전문가들을 연결해 드립니다.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {PARTNERS.map((partner, i) => (
                  <motion.div 
                    key={partner.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="glass-card p-6 space-y-4 hover:border-brand-orange transition-all group"
                  >
                    <div className="bg-brand-gray w-12 h-12 rounded-xl flex items-center justify-center group-hover:bg-brand-orange/10 transition-colors">
                      <Building2 className="text-brand-navy group-hover:text-brand-orange" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-brand-orange uppercase tracking-widest">{partner.category}</span>
                      <h3 className="text-xl font-bold">{partner.name}</h3>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-brand-navy/40">{partner.location}</span>
                      <span className="font-bold text-brand-orange">★ {partner.rating}</span>
                    </div>
                    <button className="w-full py-2 border border-brand-navy/10 rounded-lg text-sm font-bold hover:bg-brand-navy hover:text-white transition-colors">
                      상담 예약하기
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-brand-navy text-white py-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Flame className="text-brand-orange w-6 h-6" />
              <span className="text-xl font-bold">Fire Walk</span>
            </div>
            <p className="text-sm opacity-60">
              화재 이후의 삶을 다시 세우는<br />
              가장 빠르고 안전한 방법.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">서비스</h4>
            <ul className="text-sm space-y-2 opacity-60">
              <li>실시간 화재 맵</li>
              <li>AI 대응 매뉴얼</li>
              <li>복구 업체 매칭</li>
              <li>손해사정 지원</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">회사</h4>
            <ul className="text-sm space-y-2 opacity-60">
              <li>소개</li>
              <li>파트너십</li>
              <li>공지사항</li>
              <li>문의하기</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">고객센터</h4>
            <p className="text-2xl font-bold text-brand-orange">1588-0000</p>
            <p className="text-xs opacity-40 mt-2">평일 09:00 - 18:00 (주말/공휴일 휴무)</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/10 text-center text-xs opacity-40">
          © 2026 Fire Walk. All rights reserved.
        </div>
      </footer>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-brand-navy/5 px-6 py-3 flex justify-between items-center z-50">
        <MobileNavIcon active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<Flame size={20} />} />
        <MobileNavIcon active={activeTab === 'map'} onClick={() => setActiveTab('map')} icon={<MapIcon size={20} />} />
        <MobileNavIcon active={activeTab === 'report'} onClick={() => setActiveTab('report')} icon={<PlusCircle size={20} />} />
        <MobileNavIcon active={activeTab === 'guide'} onClick={() => setActiveTab('guide')} icon={<BookOpen size={20} />} />
        <MobileNavIcon active={activeTab === 'partners'} onClick={() => setActiveTab('partners')} icon={<Users size={20} />} />
      </div>
    </div>
  );
}

// --- Sub-components ---

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
        active ? 'bg-brand-orange/10 text-brand-orange' : 'text-brand-navy/40 hover:text-brand-navy'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function MobileNavIcon({ active, onClick, icon }: { active: boolean, onClick: () => void, icon: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={`p-2 rounded-xl transition-all ${
        active ? 'bg-brand-orange text-white shadow-lg shadow-brand-orange/20' : 'text-brand-navy/20'
      }`}
    >
      {icon}
    </button>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="glass-card p-8 text-left space-y-4 hover:translate-y-[-4px] transition-transform">
      <div className="bg-brand-orange/10 w-12 h-12 rounded-xl flex items-center justify-center">
        {React.cloneElement(icon as React.ReactElement, { size: 24 })}
      </div>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="text-sm text-brand-navy/60 leading-relaxed">{desc}</p>
    </div>
  );
}
