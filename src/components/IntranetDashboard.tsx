"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Calculator,
  Check,
  CheckSquare,
  ClipboardCopy,
  Coffee,
  Edit3,
  FileText,
  FolderOpen,
  GitFork,
  HelpCircle,
  Keyboard,
  Laptop,
  LogIn,
  LogOut,
  Maximize2,
  Megaphone,
  Monitor,
  Palette,
  PhoneCall,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Smartphone,
  Square,
  Tablet,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import type { StaffMember, StaffStatus } from "@/lib/hq-store";

interface Props {
  initialStaff: StaffMember[];
  hqPath: string;
}

const DEFAULT_DEPTS = ["기획부", "개발부", "디자인부", "마케팅부", "재정부"];

const NATIONALITY_BADGE: Record<string, { code: string; label: string }> = {
  한국: { code: "KR", label: "한국" },
  일본: { code: "JP", label: "일본" },
  중국: { code: "CN", label: "중국" },
  미국: { code: "US", label: "미국" },
};

const HOBBY_CAPTION: Record<string, string> = {
  jeongrihae: "퇴근 후 취미 · 복싱 짐 트레이닝",
  guchulsi: "주말 취미 · 골든아워 해변 서핑",
  ohayo: "주말 일상 · 노천 온천 료칸 힐링",
  nihao: "밤 일상 · 도심 야경 오픈카 드라이브",
  hello: "주말 취미 · 선셋 럭셔리 요트 세일링",
  hansejong: "주말 일상 · 루프탑 인피니티풀 수영",
  hwanggeumbi: "주말 취미 · 컨트리클럽 골프 라운딩",
  honggwanggo: "밤 취미 · 스픽이지 재즈 & 위스키 바",
  yugudok: "밤 취미 · 루프탑 라운지 DJ 디제잉",
  insuta: "일상 루틴 · 고층 시티뷰 피트니스 웨이트",
  burogu: "일상 루틴 · 프라이빗 리포머 기구 필라테스",
  donsera: "밤 일상 · 펜트하우스 자쿠지 테라스 와인",
};

const SHORT_SPEECH_FALLBACK: Record<string, string> = {
  jeongrihae: "전사 업무 교통정리 대기!",
  guchulsi: "구글 스토어 프리패스 대기!",
  ohayo: "오하요! 일본어 PWA 대기중",
  nihao: "니하오! 중국어 PWA 대기중",
  hello: "Hello! 영어 PWA 대기중",
  hansejong: "일본향 한국어 앱 대기중!",
  hwanggeumbi: "황금비율 비주얼 에셋 대기!",
  honggwanggo: "구글 애즈 효율 분석 대기!",
  yugudok: "유튜브 자동 업로드 스탠바이",
  insuta: "인스타 릴스 업로드 대기중",
  burogu: "SEO 블로그 자동 발행 대기",
  donsera: "1원 오차 없는 칼정산 대기!",
};

const ROOM_CONFIG: Record<
  string,
  {
    roomNo: string;
    subtitle: string;
    headerBg: string;
    rugBg: string;
    borderAccent: string;
    gridCols: string;
    colSpan: string;
  }
> = {
  기획부: {
    roomNo: "ROOM 801",
    subtitle: "Planning & Store Release",
    headerBg: "bg-[#134e3f] text-white",
    rugBg: "bg-[#f6f9f7]/90",
    borderAccent: "border-[#99bfb3]",
    gridCols: "grid-cols-1 sm:grid-cols-2",
    colSpan: "xl:order-1 xl:col-span-6",
  },
  디자인부: {
    roomNo: "ROOM 805",
    subtitle: "Brand & Visual Art Atelier",
    headerBg: "bg-[#4a2545] text-white",
    rugBg: "bg-[#fcf8fb]/90",
    borderAccent: "border-[#cfaec9]",
    gridCols: "grid-cols-1",
    colSpan: "xl:order-2 xl:col-span-3",
  },
  재정부: {
    roomNo: "ROOM 804",
    subtitle: "Finance & Settlement Vault",
    headerBg: "bg-[#713f12] text-white",
    rugBg: "bg-[#fcfaf2]/90",
    borderAccent: "border-[#d4c08d]",
    gridCols: "grid-cols-1",
    colSpan: "xl:order-3 xl:col-span-3",
  },
  개발부: {
    roomNo: "ROOM 802",
    subtitle: "일본어 · 중국어 · 영어 · 한국어개발팀",
    headerBg: "bg-[#1e3a5f] text-white",
    rugBg: "bg-[#f5f8fc]/90",
    borderAccent: "border-[#9fb6d4]",
    gridCols: "grid-cols-1 sm:grid-cols-2",
    colSpan: "xl:order-4 xl:col-span-6",
  },
  마케팅부: {
    roomNo: "ROOM 803",
    subtitle: "Ads & Content Automation Studio",
    headerBg: "bg-[#7c2d12] text-white",
    rugBg: "bg-[#fdf8f5]/90",
    borderAccent: "border-[#d8b09c]",
    gridCols: "grid-cols-1 sm:grid-cols-2",
    colSpan: "xl:order-5 xl:col-span-6",
  },
};

function getDeskPropIcon(id: string, dept: string) {
  switch (id) {
    case "jeongrihae":
      return <Tablet className="h-3.5 w-3.5 text-[#cbd5e1]" />;
    case "guchulsi":
    case "insuta":
      return <Smartphone className="h-3.5 w-3.5 text-[#86efac]" />;
    case "hwanggeumbi":
      return <Palette className="h-3.5 w-3.5 text-[#f9a8d4]" />;
    case "honggwanggo":
      return <Megaphone className="h-3.5 w-3.5 text-[#fdba74]" />;
    case "yugudok":
      return <Video className="h-3.5 w-3.5 text-[#fca5a5]" />;
    case "burogu":
      return <Keyboard className="h-3.5 w-3.5 text-[#fde68a]" />;
    case "donsera":
      return <Calculator className="h-3.5 w-3.5 text-[#fde047]" />;
    default:
      return dept === "개발부" ? (
        <Monitor className="h-3.5 w-3.5 text-[#93c5fd]" />
      ) : (
        <Laptop className="h-3.5 w-3.5 text-[#cbd5e1]" />
      );
  }
}

function getBubbleText(member: StaffMember): string {
  if (member.status === "근무중") {
    const clean = member.currentTask.trim();
    if (clean && clean.length <= 22) return clean;
    if (clean) return `${clean.slice(0, 20)}…`;
    return "현재 집중 근무 중!";
  }
  const fallback = SHORT_SPEECH_FALLBACK[member.id];
  if (
    fallback &&
    (member.currentTask.includes("대기") || member.currentTask.length > 24)
  ) {
    return fallback;
  }
  return member.currentTask.length > 22
    ? `${member.currentTask.slice(0, 20)}…`
    : member.currentTask;
}

function AvatarImage({
  src,
  name,
  mode = "crop",
  className = "",
}: {
  src: string;
  name: string;
  mode?: "crop" | "full";
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#1e3a5f] to-[#0f3d33] font-bold text-white ${className}`}
      >
        <span className="text-xl">{name.slice(0, 1)}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${name} 프로필`}
      onError={() => setFailed(true)}
      className={`${
        mode === "full"
          ? "object-contain object-center"
          : "object-cover object-top"
      } ${className}`}
    />
  );
}

export default function IntranetDashboard({ initialStaff, hqPath }: Props) {
  const [staffList, setStaffList] = useState<StaffMember[]>(initialStaff);
  const [viewMode, setViewMode] = useState<"office" | "org">("office");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [clockText, setClockText] = useState<string>("09:48");

  // Clicking an employee opens the Full-Body Showcase + Handover Modal!
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showcaseMode, setShowcaseMode] = useState<"hobby" | "work">("hobby");
  const [isZoomFullBody, setIsZoomFullBody] = useState<boolean>(false);
  const [docTab, setDocTab] = useState<"preview" | "edit" | "profile">(
    "preview"
  );
  const [draftContent, setDraftContent] = useState<string>("");
  const [customOrderText, setCustomOrderText] = useState<string>("");
  const [profileForm, setProfileForm] = useState({
    name: "",
    rank: "",
    department: "",
    team: "",
    nationality: "",
    role: "",
    projectPath: "",
    status: "대기중" as StaffStatus,
    currentTask: "",
  });

  // Modals & notifications
  const [isHireModalOpen, setIsHireModalOpen] = useState<boolean>(false);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [hireForm, setHireForm] = useState({
    id: "",
    name: "",
    rank: "대리",
    department: "기획부",
    team: "",
    nationality: "한국",
    role: "",
    projectPath: "D:\\000_New Projects",
  });

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
      );
    };
    updateClock();
    const t = setInterval(updateClock, 15000);
    return () => clearInterval(t);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const selectedMember = useMemo(
    () =>
      selectedId ? staffList.find((s) => s.id === selectedId) || null : null,
    [staffList, selectedId]
  );

  useEffect(() => {
    if (!selectedMember) return;
    setDraftContent(selectedMember.content);
    setProfileForm({
      name: selectedMember.name,
      rank: selectedMember.rank,
      department: selectedMember.department,
      team: selectedMember.team,
      nationality: selectedMember.nationality,
      role: selectedMember.role,
      projectPath: selectedMember.projectPath,
      status: selectedMember.status,
      currentTask: selectedMember.currentTask,
    });
    setDocTab("preview");
    setShowcaseMode("hobby");
    setIsZoomFullBody(false);
  }, [selectedMember?.id]);

  // ESC closes zoom first, then modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isZoomFullBody) setIsZoomFullBody(false);
        else if (isHireModalOpen) setIsHireModalOpen(false);
        else if (isGuideOpen) setIsGuideOpen(false);
        else if (selectedId) setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isZoomFullBody, isHireModalOpen, isGuideOpen, selectedId]);

  const fetchLatestStaff = useCallback(
    async (silent = false) => {
      if (!silent) setIsRefreshing(true);
      try {
        const res = await fetch("/api/staff", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const latest: StaffMember[] = data.staff || [];
        setStaffList(latest);

        if (selectedId && docTab === "preview") {
          const current = latest.find((s) => s.id === selectedId);
          if (current) setDraftContent(current.content);
        }
      } finally {
        if (!silent) setIsRefreshing(false);
      }
    },
    [docTab, selectedId]
  );

  useEffect(() => {
    const interval = setInterval(() => {
      if (docTab !== "edit" && docTab !== "profile" && !isHireModalOpen) {
        fetchLatestStaff(true);
      }
    }, 12000);
    return () => clearInterval(interval);
  }, [docTab, isHireModalOpen, fetchLatestStaff]);

  const departments = useMemo(() => {
    const extra = staffList
      .map((s) => s.department)
      .filter((d) => !DEFAULT_DEPTS.includes(d));
    return [...DEFAULT_DEPTS, ...Array.from(new Set(extra))];
  }, [staffList]);

  const matchesSearch = useCallback(
    (s: StaffMember) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.team.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.rank.toLowerCase().includes(q)
      );
    },
    [searchQuery]
  );

  const activeCount = useMemo(
    () => staffList.filter((s) => s.status === "근무중").length,
    [staffList]
  );

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} 복사됨 → 새 대화창에 붙여넣으세요!`);
    } catch {
      showToast("클립보드 복사에 실패했습니다.");
    }
  };

  const handleSaveContent = useCallback(async () => {
    if (!selectedMember) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/staff/${selectedMember.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draftContent }),
      });
      if (!res.ok) throw new Error("저장 실패");
      const data = await res.json();
      setStaffList((prev) =>
        prev.map((item) => (item.id === selectedMember.id ? data.staff : item))
      );
      setDocTab("preview");
      showToast(`${selectedMember.name} ${selectedMember.rank} 인수인계서(.md) 저장 완료!`);
    } catch {
      showToast("저장 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  }, [selectedMember, draftContent, showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        if (selectedId && docTab === "edit") {
          e.preventDefault();
          handleSaveContent();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId, docTab, handleSaveContent]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/staff/${selectedMember.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      if (!res.ok) throw new Error("인사정보 저장 실패");
      const data = await res.json();
      setStaffList((prev) =>
        prev.map((item) => (item.id === selectedMember.id ? data.staff : item))
      );
      setDocTab("preview");
      showToast(`${data.staff.name} ${data.staff.rank} 인사기록이 업데이트되었습니다.`);
    } catch {
      showToast("인사정보 저장에 실패했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleChecklistLine = async (lineIndex: number) => {
    if (!selectedMember) return;
    const lines = selectedMember.content.split("\n");
    const target = lines[lineIndex];
    if (!target) return;

    if (target.includes("- [ ] ")) {
      lines[lineIndex] = target.replace("- [ ] ", "- [x] ");
    } else if (target.includes("- [x] ") || target.includes("- [X] ")) {
      lines[lineIndex] = target.replace(/- \[[xX]\] /, "- [ ] ");
    } else {
      return;
    }

    const updatedContent = lines.join("\n");
    setDraftContent(updatedContent);

    const res = await fetch(`/api/staff/${selectedMember.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: updatedContent }),
    });
    if (res.ok) {
      const data = await res.json();
      setStaffList((prev) =>
        prev.map((item) => (item.id === selectedMember.id ? data.staff : item))
      );
      showToast("체크리스트가 .md 파일에 반영되었습니다.");
    }
  };

  const handleHireSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(hireForm),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "신규 채용 실패");
        return;
      }
      await fetchLatestStaff(true);
      setIsHireModalOpen(false);
      setSelectedId(data.staff.id);
      setHireForm({
        id: "",
        name: "",
        rank: "대리",
        department: "기획부",
        team: "",
        nationality: "한국",
        role: "",
        projectPath: "D:\\000_New Projects",
      });
      showToast(`${data.staff.name} ${data.staff.rank} 입사 및 책상 배정 완료!`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteStaff = async () => {
    if (!selectedMember) return;
    const ok = window.confirm(
      `정말 ${selectedMember.name} ${selectedMember.rank}의 좌석과 인수인계 파일(.md)을 삭제하시겠습니까?`
    );
    if (!ok) return;

    const res = await fetch(`/api/staff/${selectedMember.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setStaffList((prev) => prev.filter((s) => s.id !== selectedMember.id));
      setSelectedId(null);
      showToast("퇴사 처리 및 조직도 갱신이 완료되었습니다.");
    }
  };

  const handleUploadAvatar = async (
    kind: "work" | "hobby",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !selectedMember) return;
    setIsSaving(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", kind);
      const res = await fetch(`/api/staff/${selectedMember.id}/avatar`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "이미지 업로드에 실패했습니다.");
        return;
      }
      setStaffList((prev) =>
        prev.map((item) => (item.id === selectedMember.id ? data.staff : item))
      );
      setShowcaseMode(kind);
      showToast(
        `${selectedMember.name} ${selectedMember.rank}의 ${
          kind === "work" ? "사무실 업무 스냅" : "일상·취미 스냅"
        } 이미지가 교체되었습니다!`
      );
    } finally {
      setIsSaving(false);
      e.target.value = "";
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Floating Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[70] flex max-w-md items-center gap-2.5 rounded-xl border border-[#146c54] bg-[#0f352d] px-4 py-3 text-xs font-semibold text-white shadow-2xl">
          <Check className="h-4 w-4 shrink-0 text-[#4ade80]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top HQ Lobby Signboard Header */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#0a2620] bg-[#0f352d] px-5 py-2.5 text-white shadow-md">
        <div className="flex items-center gap-3">
          <img
            src="/jiwoo-logo.png"
            alt="Jiwoo & Co. Logo"
            className="h-9 w-9 rounded-lg border border-white/20 object-cover shadow-sm"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight text-white">
                Jiwoo &amp; Co.
              </span>
              <span className="rounded bg-[#d97706]/25 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#fcd34d] ring-1 ring-[#fcd34d]/40">
                8F HEADQUARTERS
              </span>
            </div>
            <p className="text-[11px] text-[#a7f3d0]/80">
              첫 화면은 사무실 업무 스냅 · 클릭하면 퇴근 후 일상·취미 스냅과 서류철이 열립니다
            </p>
          </div>
        </div>

        {/* Center Visual Mode Switcher */}
        <div className="flex items-center rounded-lg bg-[#09221d] p-1 ring-1 ring-white/15">
          <button
            type="button"
            onClick={() => setViewMode("office")}
            className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition ${
              viewMode === "office"
                ? "bg-[#146c54] text-white shadow"
                : "text-[#a7f3d0]/75 hover:text-white"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            사무실 플로어
          </button>
          <button
            type="button"
            onClick={() => setViewMode("org")}
            className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition ${
              viewMode === "org"
                ? "bg-[#146c54] text-white shadow"
                : "text-[#a7f3d0]/75 hover:text-white"
            }`}
          >
            <GitFork className="h-3.5 w-3.5" />
            비주얼 조직도
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <div className="relative hidden sm:block">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#a7f3d0]/60" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="직원·업무 찾기..."
              className="w-40 rounded-lg border border-white/15 bg-[#09221d] py-1.5 pl-8 pr-2.5 text-xs text-white placeholder-[#a7f3d0]/50 focus:border-[#34d399] focus:outline-none"
            />
          </div>

          <div className="hidden items-center gap-1.5 rounded-lg bg-[#09221d] px-3 py-1.5 text-xs ring-1 ring-white/10 lg:flex">
            <span className="h-2 w-2 rounded-full bg-[#4ade80]" />
            <span className="text-[#d1fae5]">
              근무 <strong>{activeCount}</strong> / {staffList.length}명
            </span>
          </div>

          <button
            type="button"
            onClick={() => fetchLatestStaff(false)}
            className="rounded-lg border border-white/15 bg-white/10 p-2 text-white transition hover:bg-white/20"
            title="최신 .md 인수인계 상태 동기화"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={() => setIsGuideOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <HelpCircle className="h-3.5 w-3.5 text-[#fcd34d]" />
            <span className="hidden md:inline">사용법</span>
          </button>

          <button
            type="button"
            onClick={() => setIsHireModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#eab308] px-3 py-1.5 text-xs font-extrabold text-[#1c1917] shadow transition hover:bg-[#facc15]"
          >
            <Plus className="h-3.5 w-3.5" />
            신규 채용
          </button>
        </div>
      </header>

      {/* =========================================================
          VIEW 1: ARCHITECTURAL OFFICE FLOORPLAN VIEW
         ========================================================= */}
      {viewMode === "office" ? (
        <main className="office-floor-bg flex-1 p-4 md:p-6">
          <div className="mx-auto max-w-[1520px] rounded-2xl border-4 border-[#c9b99f] bg-[#efe7da]/60 p-4 shadow-xl backdrop-blur-[1px] md:p-6">
            {/* Panoramic Window Strip */}
            <div className="mb-5 flex items-center justify-between rounded-lg border border-[#bae6fd] bg-gradient-to-r from-[#e0f2fe] via-[#fef9c3]/70 to-[#e0f2fe] px-4 py-1.5 text-[11px] font-bold tracking-wider text-[#0369a1] shadow-inner">
              <span>PANORAMIC CITY WINDOW · 채광창</span>
              <span>JIWOO &amp; CO. 8F OFFICE FLOOR</span>
              <span>SEOUL HQ · {clockText}</span>
            </div>

            {/* Top Executive Row: CEO Suite + Office Cafe Lounge */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <section className="relative overflow-hidden rounded-xl border-2 border-[#bfa37a] bg-gradient-to-br from-[#faf6ef] to-[#f0e6d6] p-4 shadow-md lg:col-span-8">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#decbb1] pb-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#3d2817] px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#fcd34d]">
                      CEO SUITE · 대표이사실
                    </span>
                    <span className="text-xs font-semibold text-[#57412d]">
                      전사 총괄 지휘석
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        "정리해 부장 출근해. 전 부서 인수인계 현황 한눈에 브리핑해줘.",
                        "기획부장 호출 인터폰"
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f352d] px-3 py-1.5 text-xs font-bold text-[#fcd34d] shadow transition hover:bg-[#145346]"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    비서·기획부장 브리핑 호출
                  </button>
                </div>

                <div className="flex flex-col items-center gap-4 sm:flex-row">
                  <div className="flex flex-col items-center">
                    <div className="relative">
                      <img
                        src="/avatars/ceo.jpg"
                        alt="대표님 아바타"
                        className="h-24 w-24 rounded-2xl border-2 border-[#d97706] object-cover shadow-md"
                      />
                      <span className="absolute -bottom-1 -right-1 rounded-full bg-[#16a34a] px-2 py-0.5 text-[10px] font-extrabold text-white ring-2 ring-white">
                        CEO
                      </span>
                    </div>
                    <div className="mt-2 w-40 rounded-lg border-b-4 border-[#291a0e] bg-[#4a321f] px-3 py-1.5 text-center text-white shadow">
                      <div className="text-xs font-extrabold text-[#fde68a]">
                        대표님
                      </div>
                      <div className="text-[10px] text-[#d6c5b3]">
                        Founder &amp; CEO
                      </div>
                    </div>
                  </div>

                  <div className="grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-5">
                    {departments.map((dept) => {
                      const deptStaff = staffList.filter(
                        (s) => s.department === dept
                      );
                      const working = deptStaff.filter(
                        (s) => s.status === "근무중"
                      ).length;
                      return (
                        <div
                          key={dept}
                          className="rounded-lg border border-[#dfd1bc] bg-white/85 p-2.5 text-center shadow-xs"
                        >
                          <div className="text-xs font-extrabold text-[#292524]">
                            {dept}
                          </div>
                          <div className="mt-1 text-lg font-black text-[#0f352d]">
                            {deptStaff.length}
                            <span className="ml-0.5 text-xs font-semibold text-[#78716c]">
                              팀
                            </span>
                          </div>
                          <div className="mt-0.5 text-[10px] font-medium text-[#57534e]">
                            {working > 0 ? `근무중 ${working}명` : "전원 대기중"}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              <section className="flex flex-col justify-between rounded-xl border-2 border-[#c7b9a5] bg-[#f8f4ec]/90 p-4 shadow-md lg:col-span-4">
                <div className="flex items-center justify-between border-b border-[#e5dac9] pb-2">
                  <span className="inline-flex items-center gap-1.5 rounded bg-[#78350f] px-2 py-0.5 text-[10px] font-extrabold text-[#fef3c7]">
                    <Coffee className="h-3 w-3" />
                    CAFE &amp; LOUNGE · 사내 카페
                  </span>
                  <span className="font-mono text-sm font-black text-[#44403c]">
                    {clockText}
                  </span>
                </div>

                <div className="my-3 flex items-center gap-3 rounded-lg border border-[#e7dfd3] bg-white p-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fef3c7] text-[#b45309]">
                    <Coffee className="h-6 w-6" />
                  </div>
                  <div className="text-xs leading-snug text-[#44403c]">
                    <div className="font-bold text-[#1c1917]">
                      클릭 시 일상·취미 스냅 &amp; 서류철 오픈
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#78716c]">
                      사무실에 앉아 일하는 직원을 클릭하시면 퇴근 후 매력적인 취미 일상 모습과 인수인계서를 보실 수 있습니다.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#78716c]">
                  <span>본부 DB: 실시간 마크다운(.md) 연동</span>
                  <button
                    type="button"
                    onClick={() => copyText(hqPath, "본부 폴더 경로")}
                    className="font-bold text-[#0f352d] hover:underline"
                  >
                    본부 경로 복사
                  </button>
                </div>
              </section>
            </div>

            {/* Central Office Hallway */}
            <div className="my-4 flex items-center justify-center gap-4 rounded-lg border border-dashed border-[#bfa98c] bg-[#e3d7c4]/70 py-1.5 text-[10px] font-extrabold tracking-[0.25em] text-[#6b573f]">
              <span>◀ ROOM 801 기획부 · 805 디자인부 · 804 재정부</span>
              <span>·</span>
              <span>MAIN CORRIDOR (중앙 복도)</span>
              <span>·</span>
              <span>ROOM 802 개발부 · 803 마케팅부 ▶</span>
            </div>

            {/* 4 Department Glass-Walled Office Rooms */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              {departments.map((dept) => {
                const members = staffList.filter(
                  (s) => s.department === dept && matchesSearch(s)
                );
                if (members.length === 0) return null;

                const cfg = ROOM_CONFIG[dept] || {
                  roomNo: "ROOM 805",
                  subtitle: `${dept} Office`,
                  headerBg: "bg-[#334155] text-white",
                  rugBg: "bg-white/90",
                  borderAccent: "border-[#cbd5e1]",
                  gridCols: "grid-cols-1 sm:grid-cols-2",
                  colSpan: "xl:col-span-6",
                };

                return (
                  <section
                    key={dept}
                    className={`flex flex-col overflow-hidden rounded-2xl border-2 ${cfg.borderAccent} ${cfg.rugBg} ${cfg.colSpan} shadow-lg`}
                  >
                    <div
                      className={`flex items-center justify-between px-4 py-2.5 ${cfg.headerBg}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-black/25 px-1.5 py-0.5 font-mono text-[10px] font-bold">
                          {cfg.roomNo}
                        </span>
                        <h2 className="text-sm font-extrabold tracking-tight">
                          {dept}
                        </h2>
                        <span className="hidden text-[11px] opacity-80 sm:inline">
                          · {cfg.subtitle}
                        </span>
                      </div>
                      <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
                        {members.length}석
                      </span>
                    </div>

                    {/* Desks Floor Grid */}
                    <div className={`grid flex-1 gap-4 p-4 ${cfg.gridCols}`}>
                      {members.map((member) => {
                        const isWorking = member.status === "근무중";
                        const nat =
                          NATIONALITY_BADGE[member.nationality] || {
                            code: member.nationality,
                            label: member.nationality,
                          };
                        const bubble = getBubbleText(member);

                        return (
                          <div
                            key={member.id}
                            onClick={() => setSelectedId(member.id)}
                            className="group relative flex cursor-pointer flex-col items-center pt-2 transition-transform duration-200 hover:-translate-y-1"
                          >
                            {/* Floating Short Speech Bubble */}
                            <div className="speech-float relative mb-2 max-w-[205px] rounded-full border border-[#d6cfc2] bg-white px-3 py-1 text-center text-[11px] font-semibold text-[#292524] shadow-sm">
                              <span className="line-clamp-1">{bubble}</span>
                              <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-[#d6cfc2] bg-white" />
                            </div>

                            {/* Seated Office Work Snap Window Behind Desk */}
                            <div className="relative w-full max-w-[192px] overflow-hidden rounded-t-2xl border-2 border-b-0 border-[#d6cfc2] bg-[#fafaf9] shadow-sm">
                              <div className="relative aspect-[3/4] w-full overflow-hidden">
                                <AvatarImage
                                  src={member.avatar}
                                  name={member.name}
                                  mode="crop"
                                  className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                                />
                                {/* Nationality Tag */}
                                <span className="absolute left-2 top-2 rounded-md bg-black/65 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-xs">
                                  {nat.code}
                                </span>
                                {/* Hobby snap hint pill on hover */}
                                <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                                  <Maximize2 className="h-2.5 w-2.5 text-[#4ade80]" />
                                  일상·취미 보기
                                </span>
                                {/* Live Working LED Lamp */}
                                <span
                                  className={`absolute right-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow ${
                                    isWorking
                                      ? "bg-[#16a34a] text-white"
                                      : "bg-white/90 text-[#44403c]"
                                  }`}
                                >
                                  <span
                                    className={`h-1.5 w-1.5 rounded-full ${
                                      isWorking
                                        ? "animate-ping bg-white"
                                        : "bg-[#a8a29e]"
                                    }`}
                                  />
                                  {member.status}
                                </span>
                              </div>
                            </div>

                            {/* 3D Wooden Office Desk Front & Brass Nameplate */}
                            <div className="w-full max-w-[200px] rounded-xl border-b-4 border-[#3b2616] bg-gradient-to-b from-[#6d4c33] to-[#523723] p-2.5 text-white shadow-md">
                              <div className="mb-1.5 flex items-center justify-between px-1">
                                <div className="flex items-center gap-1.5">
                                  {getDeskPropIcon(member.id, member.department)}
                                  <span
                                    className={`h-1.5 w-5 rounded-full ${
                                      isWorking
                                        ? "bg-[#4ade80] shadow-[0_0_6px_#4ade80]"
                                        : "bg-white/25"
                                    }`}
                                  />
                                </div>
                                <Coffee className="h-3 w-3 text-[#fde68a]/80" />
                              </div>

                              <div className="rounded-lg bg-[#27180d]/85 px-2.5 py-1.5 text-center ring-1 ring-[#b08968]/40">
                                <div className="text-sm font-extrabold tracking-tight text-[#fef3c7]">
                                  {member.name}{" "}
                                  <span className="text-xs font-semibold text-[#d6c1ab]">
                                    {member.rank}
                                  </span>
                                </div>
                                <div className="mt-0.5 truncate text-[11px] font-medium text-[#e7d5c3]">
                                  {member.team}
                                </div>
                              </div>

                              <div className="mt-2 grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyText(
                                      `${member.name} 출근해`,
                                      `${member.name} ${member.rank} 출근`
                                    );
                                  }}
                                  className="flex items-center justify-center gap-1 rounded bg-[#146c54] py-1 text-[11px] font-bold text-white transition hover:bg-[#198769]"
                                >
                                  <LogIn className="h-3 w-3" />
                                  출근호출
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedId(member.id);
                                  }}
                                  className="flex items-center justify-center gap-1 rounded bg-white/15 py-1 text-[11px] font-semibold text-[#fef3c7] transition hover:bg-white/25"
                                >
                                  <Maximize2 className="h-3 w-3" />
                                  일상·서류
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        </main>
      ) : (
        /* =========================================================
           VIEW 2: VISUAL PORTRAIT HIERARCHY ORG CHART TREE
           ========================================================= */
        <main className="org-wall-bg flex-1 overflow-x-auto p-6 md:p-10">
          <div className="mx-auto min-w-[1140px] max-w-[1520px]">
            <div className="flex flex-col items-center">
              <div className="relative flex items-center gap-4 rounded-2xl border-2 border-[#d97706] bg-[#0f352d] px-6 py-4 text-white shadow-xl">
                <img
                  src="/avatars/ceo.jpg"
                  alt="대표님"
                  className="h-20 w-20 rounded-xl border-2 border-[#fcd34d] object-cover shadow"
                />
                <div>
                  <span className="rounded bg-[#d97706] px-2 py-0.5 text-[10px] font-black tracking-widest text-white">
                    CHIEF EXECUTIVE OFFICER
                  </span>
                  <div className="mt-1 text-xl font-black">대표님</div>
                  <div className="text-xs text-[#a7f3d0]">
                    Jiwoo &amp; Co. 총괄 대표이사
                  </div>
                </div>
              </div>
              <div className="h-8 w-0.5 bg-[#78716c]" />
            </div>

            <div className="relative pt-6">
              <div className="absolute left-[10%] right-[10%] top-0 h-0.5 bg-[#78716c]" />

              <div className="grid grid-cols-5 gap-4">
                {departments.slice(0, 5).map((dept) => {
                  const deptMembers = staffList.filter(
                    (s) => s.department === dept && matchesSearch(s)
                  );
                  const cfg = ROOM_CONFIG[dept] || ROOM_CONFIG["기획부"];

                  return (
                    <div key={dept} className="relative flex flex-col items-center">
                      <div className="-mt-6 h-6 w-0.5 bg-[#78716c]" />

                      <div
                        className={`w-full max-w-[230px] rounded-xl px-4 py-2.5 text-center shadow-md ${cfg.headerBg}`}
                      >
                        <div className="text-sm font-black tracking-wide">
                          {dept}
                        </div>
                        <div className="text-[11px] opacity-85">
                          {deptMembers.length}개 전담팀
                        </div>
                      </div>

                      <div className="flex w-full flex-col items-center">
                        {deptMembers.map((member) => {
                          const isWorking = member.status === "근무중";
                          const nat =
                            NATIONALITY_BADGE[member.nationality] || {
                              code: member.nationality,
                              label: member.nationality,
                            };

                          return (
                            <div
                              key={member.id}
                              className="flex w-full flex-col items-center"
                            >
                              <div className="h-5 w-0.5 bg-[#a8a29e]" />

                              <div
                                onClick={() => setSelectedId(member.id)}
                                className="group w-full max-w-[224px] cursor-pointer overflow-hidden rounded-2xl border border-[#d6d3d1] bg-white shadow-md transition duration-200 hover:-translate-y-1 hover:border-[#146c54] hover:shadow-xl"
                              >
                                <div className="flex items-center justify-between bg-[#f5f5f4] px-3 py-1.5">
                                  <span className="font-mono text-[10px] font-bold text-[#57534e]">
                                    JIWOO ID · {nat.code}
                                  </span>
                                  <span className="h-1.5 w-7 rounded-full bg-[#d6d3d1]" />
                                  <span
                                    className={`h-2.5 w-2.5 rounded-full ${
                                      isWorking
                                        ? "bg-[#16a34a] ring-2 ring-[#bbf7d0]"
                                        : "bg-[#a8a29e]"
                                    }`}
                                    title={member.status}
                                  />
                                </div>

                                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#fafaf9]">
                                  <AvatarImage
                                    src={member.avatar}
                                    name={member.name}
                                    mode="crop"
                                    className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                                  />
                                  <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
                                    <Maximize2 className="h-2.5 w-2.5 text-[#4ade80]" />
                                    일상·취미
                                  </span>
                                </div>

                                <div className="p-3 text-center">
                                  <span className="inline-block rounded-full bg-[#f5f5f4] px-2.5 py-0.5 text-[11px] font-bold text-[#44403c]">
                                    {member.team}
                                  </span>
                                  <div className="mt-1.5 text-base font-black text-[#1c1917]">
                                    {member.name}{" "}
                                    <span className="text-xs font-bold text-[#57534e]">
                                      {member.rank}
                                    </span>
                                  </div>

                                  <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        copyText(
                                          `${member.name} 출근해`,
                                          `${member.name} 출근 명령어`
                                        );
                                      }}
                                      className="flex items-center justify-center gap-1 rounded-lg bg-[#0f352d] py-1.5 text-[11px] font-bold text-white transition hover:bg-[#146c54]"
                                    >
                                      <LogIn className="h-3 w-3" />
                                      출근
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedId(member.id);
                                      }}
                                      className="flex items-center justify-center gap-1 rounded-lg border border-[#d6d3d1] bg-[#fafaf9] py-1.5 text-[11px] font-bold text-[#292524] transition hover:bg-[#f5f5f4]"
                                    >
                                      <Maximize2 className="h-3 w-3" />
                                      일상·서류
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* =========================================================
          2-COLUMN FULL-BODY SHOWCASE + HANDOVER BINDER MODAL
         ========================================================= */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs md:p-6"
          onClick={() => setSelectedId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-white shadow-2xl md:flex-row"
          >
            {/* LEFT PANE: OFF-DUTY HOBBY & LIFESTYLE CANDID SHOWCASE */}
            <div
              onClick={() => setIsZoomFullBody(true)}
              className="group relative flex h-80 w-full shrink-0 cursor-zoom-in items-center justify-center overflow-hidden bg-[#101413] md:h-full md:w-[390px] lg:w-[430px]"
              title="클릭하면 사진을 전체 화면으로 크게 확대합니다"
            >
              <AvatarImage
                src={
                  showcaseMode === "hobby"
                    ? selectedMember.hobbyAvatar || selectedMember.avatar
                    : selectedMember.avatar
                }
                name={selectedMember.name}
                mode="full"
                className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
              />

              {/* Top Switcher: Hobby Snap vs Office Work Snap */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-black/70 p-1 text-[11px] font-bold text-white backdrop-blur-md ring-1 ring-white/15"
              >
                <button
                  type="button"
                  onClick={() => setShowcaseMode("hobby")}
                  className={`rounded-full px-2.5 py-1 transition ${
                    showcaseMode === "hobby"
                      ? "bg-[#146c54] text-white"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  일상·취미 스냅
                </button>
                <button
                  type="button"
                  onClick={() => setShowcaseMode("work")}
                  className={`rounded-full px-2.5 py-1 transition ${
                    showcaseMode === "work"
                      ? "bg-[#146c54] text-white"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  사무실 스냅
                </button>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomFullBody(true);
                }}
                className="absolute right-3 top-3 rounded-full bg-black/65 p-2 text-white backdrop-blur-xs transition hover:bg-black/85"
                title="전체화면 확대"
              >
                <Maximize2 className="h-3.5 w-3.5 text-[#4ade80]" />
              </button>

              {/* Bottom Glass Nameplate & Hobby Overlay */}
              <div className="absolute inset-x-3 bottom-3 rounded-xl border border-white/15 bg-black/65 px-4 py-2.5 text-white backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6ee7b7]">
                    {showcaseMode === "hobby"
                      ? HOBBY_CAPTION[selectedMember.id] || "퇴근 후 일상 · 취미 스냅"
                      : `${selectedMember.department} · ${selectedMember.team} 근무 스냅`}
                  </span>
                  <span className="font-mono text-[11px] text-white/75">
                    {selectedMember.nationality}
                  </span>
                </div>
                <div className="mt-0.5 text-lg font-black">
                  {selectedMember.name}{" "}
                  <span className="text-xs font-semibold text-white/80">
                    {selectedMember.rank}
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT PANE: DISPATCH CONTROLS & .MD HANDOVER BINDER */}
            <div className="flex min-h-0 flex-1 flex-col bg-white">
              {/* Header */}
              <div className="border-b border-[#e7e5e4] bg-[#faf8f5] p-4 md:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-[#0f352d] px-2 py-0.5 text-[11px] font-bold text-white">
                        {selectedMember.department} · {selectedMember.team}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          selectedMember.status === "근무중"
                            ? "bg-[#dcfce7] text-[#15803d]"
                            : "bg-[#e7e5e4] text-[#44403c]"
                        }`}
                      >
                        {selectedMember.status}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-xl font-black text-[#1c1917]">
                      {selectedMember.name}{" "}
                      <span className="text-sm font-bold text-[#57534e]">
                        {selectedMember.rank}
                      </span>
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#57534e]">
                      {selectedMember.role}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="rounded-lg p-1.5 text-[#78716c] transition hover:bg-[#e7e5e4] hover:text-[#1c1917]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* One-Click Chat Dispatch Controls */}
                <div className="mt-3.5 rounded-xl border border-[#e7e5e4] bg-white p-3 shadow-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          `${selectedMember.name} 출근해`,
                          `${selectedMember.name} 출근 호출문`
                        )
                      }
                      className="flex items-center justify-center gap-1.5 rounded-lg bg-[#146c54] px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#0f513e]"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      &ldquo;{selectedMember.name} 출근해&rdquo; 복사
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          "퇴근하고 오늘 진행한 내용 인수인계서에 정리해줘. 그리고 이 창 정리해.",
                          "퇴근 및 대화창 정리 명령어"
                        )
                      }
                      className="flex items-center justify-center gap-1.5 rounded-lg border border-[#d6d3d1] bg-[#fafaf9] px-3 py-2 text-xs font-bold text-[#1c1917] transition hover:bg-[#f5f5f4]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      퇴근 + 창정리 복사
                    </button>
                  </div>

                  <div className="mt-2 flex gap-1.5">
                    <input
                      type="text"
                      value={customOrderText}
                      onChange={(e) => setCustomOrderText(e.target.value)}
                      placeholder={`${selectedMember.name}에게 바로 시킬 업무 입력...`}
                      className="flex-1 rounded-lg border border-[#d6d3d1] px-3 py-1.5 text-xs text-[#1c1917] placeholder-[#a8a29e] focus:border-[#146c54] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const order = customOrderText.trim();
                        const prompt = order
                          ? `${selectedMember.name} 출근해. 인수인계서 확인하고 다음 업무 바로 진행해줘: ${order}`
                          : `${selectedMember.name} 출근해. 인수인계서 확인하고 오늘 할 일 브리핑해줘.`;
                        copyText(prompt, "출근 + 업무지시문");
                        setCustomOrderText("");
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#1c1917] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#292524]"
                    >
                      <Send className="h-3 w-3" />
                      지시 복사
                    </button>
                  </div>
                </div>
              </div>

              {/* Binder Tabs */}
              <div className="flex items-center justify-between border-b border-[#e7e5e4] bg-[#f5f5f4] px-5 py-2">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setDocTab("preview")}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      docTab === "preview"
                        ? "bg-[#0f352d] text-white"
                        : "text-[#57534e] hover:bg-[#e7e5e4]"
                    }`}
                  >
                    <FileText className="h-3 w-3" />
                    인수인계 서류철
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftContent(selectedMember.content);
                      setDocTab("edit");
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      docTab === "edit"
                        ? "bg-[#0f352d] text-white"
                        : "text-[#57534e] hover:bg-[#e7e5e4]"
                    }`}
                  >
                    메모 직접 편집 (.md)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDocTab("profile")}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      docTab === "profile"
                        ? "bg-[#0f352d] text-white"
                        : "text-[#57534e] hover:bg-[#e7e5e4]"
                    }`}
                  >
                    <Edit3 className="h-3 w-3" />
                    인사·경로 설정
                  </button>
                </div>
                <span className="font-mono text-[11px] text-[#78716c]">
                  {selectedMember.id}.md
                </span>
              </div>

              {/* Binder Scroll Body */}
              <div className="flex-1 overflow-y-auto p-5">
                {docTab === "preview" && (
                  <div className="space-y-2.5 text-xs leading-relaxed text-[#292524]">
                    <div className="mb-3 flex items-center justify-between rounded-lg border border-[#e7e5e4] bg-[#fafaf9] px-3 py-2">
                      <div className="flex min-w-0 items-center gap-2 text-[#57534e]">
                        <FolderOpen className="h-4 w-4 shrink-0 text-[#146c54]" />
                        <span className="truncate font-mono text-[11px]">
                          {selectedMember.projectPath}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            selectedMember.projectPath,
                            "담당 프로젝트 폴더 경로"
                          )
                        }
                        className="shrink-0 text-[11px] font-bold text-[#146c54] hover:underline"
                      >
                        경로복사
                      </button>
                    </div>

                    {selectedMember.content.split("\n").map((line, idx) => {
                      const trimmed = line.trim();
                      if (!trimmed) return <div key={idx} className="h-1.5" />;
                      if (trimmed.startsWith("## ")) {
                        return (
                          <h3
                            key={idx}
                            className="mt-4 border-b border-[#e7e5e4] pb-1 text-sm font-extrabold text-[#0f352d] first:mt-0"
                          >
                            {trimmed.replace(/^##\s+/, "")}
                          </h3>
                        );
                      }
                      if (trimmed.startsWith("- [ ] ")) {
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleToggleChecklistLine(idx)}
                            className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-[#f5f5f4]"
                          >
                            <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#78716c]" />
                            <span>{trimmed.replace(/^- \[ \]\s+/, "")}</span>
                          </button>
                        );
                      }
                      if (
                        trimmed.startsWith("- [x] ") ||
                        trimmed.startsWith("- [X] ")
                      ) {
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleToggleChecklistLine(idx)}
                            className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-[#78716c] line-through transition hover:bg-[#f5f5f4]"
                          >
                            <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#16a34a]" />
                            <span>{trimmed.replace(/^- \[[xX]\]\s+/, "")}</span>
                          </button>
                        );
                      }
                      if (trimmed.startsWith("- ")) {
                        return (
                          <div key={idx} className="flex items-start gap-2 pl-1.5">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#146c54]" />
                            <span>
                              {trimmed
                                .replace(/^-\s+/, "")
                                .replace(/\*\*(.*?)\*\*/g, "$1")}
                            </span>
                          </div>
                        );
                      }
                      return (
                        <p key={idx} className="text-[#44403c]">
                          {trimmed.replace(/\*\*(.*?)\*\*/g, "$1")}
                        </p>
                      );
                    })}
                  </div>
                )}

                {docTab === "edit" && (
                  <div className="flex h-full flex-col gap-3">
                    <textarea
                      value={draftContent}
                      onChange={(e) => setDraftContent(e.target.value)}
                      rows={16}
                      className="w-full flex-1 rounded-xl border border-[#d6d3d1] bg-[#fafaf9] p-3.5 font-mono text-xs leading-relaxed text-[#1c1917] focus:border-[#146c54] focus:bg-white focus:outline-none"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[#78716c]">
                        <kbd className="rounded border px-1.5 py-0.5">Ctrl + S</kbd>{" "}
                        즉시 파일 저장
                      </span>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={handleSaveContent}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#146c54] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#0f513e]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {isSaving ? "저장 중..." : "원본 .md 파일에 저장"}
                      </button>
                    </div>
                  </div>
                )}

                {docTab === "profile" && (
                  <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
                    {/* Google Flow / Custom Snap Direct Upload Box */}
                    <div className="rounded-xl border border-[#d6d3d1] bg-[#fafaf9] p-3">
                      <div className="font-extrabold text-[#0f352d]">
                        캐릭터 스냅 이미지 교체 (Google Flow 등 외부 이미지 업로드)
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#78716c]">
                        다운로드하신 이미지를 선택하면 즉시 해당 직원의 책상/일상 스냅으로 영구 적용됩니다.
                      </p>
                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0f352d] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#146c54]">
                          <Upload className="h-3.5 w-3.5" />
                          사무실 스냅 업로드
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => handleUploadAvatar("work", e)}
                            className="hidden"
                          />
                        </label>
                        <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#0f352d] bg-white px-3 py-2 text-xs font-bold text-[#0f352d] transition hover:bg-[#f0fdf4]">
                          <Upload className="h-3.5 w-3.5" />
                          일상·취미 스냅 업로드
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => handleUploadAvatar("hobby", e)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block font-bold text-[#44403c]">
                          이름 (호출명)
                        </label>
                        <input
                          type="text"
                          required
                          value={profileForm.name}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, name: e.target.value })
                          }
                          className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-bold text-[#44403c]">
                          직급
                        </label>
                        <input
                          type="text"
                          required
                          value={profileForm.rank}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, rank: e.target.value })
                          }
                          className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-bold text-[#44403c]">
                          부서
                        </label>
                        <input
                          type="text"
                          required
                          value={profileForm.department}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              department: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-bold text-[#44403c]">
                          소속 팀
                        </label>
                        <input
                          type="text"
                          required
                          value={profileForm.team}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, team: e.target.value })
                          }
                          className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-bold text-[#44403c]">
                          국적
                        </label>
                        <input
                          type="text"
                          value={profileForm.nationality}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              nationality: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-bold text-[#44403c]">
                          근무 상태 램프
                        </label>
                        <select
                          value={profileForm.status}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              status: e.target.value as StaffStatus,
                            })
                          }
                          className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                        >
                          <option value="대기중">대기중</option>
                          <option value="근무중">근무중</option>
                          <option value="점검필요">점검필요</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block font-bold text-[#44403c]">
                        전담 업무
                      </label>
                      <input
                        type="text"
                        value={profileForm.role}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, role: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold text-[#44403c]">
                        연결할 작업 폴더 경로 (projectPath)
                      </label>
                      <input
                        type="text"
                        value={profileForm.projectPath}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            projectPath: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2 font-mono"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block font-bold text-[#44403c]">
                        책상 말풍선 (현재 진행 상태 한 줄)
                      </label>
                      <input
                        type="text"
                        value={profileForm.currentTask}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            currentTask: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-3">
                      <button
                        type="button"
                        onClick={handleDeleteStaff}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#dc2626] hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        퇴사 처리(파일 삭제)
                      </button>
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="rounded-lg bg-[#146c54] px-4 py-2 font-extrabold text-white hover:bg-[#0f513e]"
                      >
                        인사기록 저장
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between border-t border-[#e7e5e4] bg-[#fafaf9] px-5 py-2.5 text-[11px] text-[#78716c]">
                <span>최근 인수인계: {selectedMember.updatedAt || "-"}</span>
                <button
                  type="button"
                  onClick={() =>
                    copyText(selectedMember.filePath, "인수인계 .md 파일 절대경로")
                  }
                  className="inline-flex items-center gap-1 font-bold text-[#0f352d] hover:underline"
                >
                  <ClipboardCopy className="h-3 w-3" />
                  .md 경로 복사
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          FULL-SCREEN FULL-BODY ZOOM LIGHTBOX
         ========================================================= */}
      {selectedMember && isZoomFullBody && (
        <div
          onClick={() => setIsZoomFullBody(false)}
          className="fixed inset-0 z-[60] flex cursor-zoom-out flex-col items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            onClick={() => setIsZoomFullBody(false)}
            className="absolute right-6 top-6 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/30"
          >
            <X className="h-6 w-6" />
          </button>
          <AvatarImage
            src={
              showcaseMode === "hobby"
                ? selectedMember.hobbyAvatar || selectedMember.avatar
                : selectedMember.avatar
            }
            name={selectedMember.name}
            mode="full"
            className="max-h-[86vh] w-auto rounded-xl shadow-2xl"
          />
          <div className="mt-3 text-center text-white">
            <span className="text-base font-black">
              {selectedMember.name} {selectedMember.rank}
            </span>
            <span className="ml-2 text-xs text-white/75">
              ({selectedMember.department} · {selectedMember.team})
            </span>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 1: HIRE NEW EMPLOYEE
         ========================================================= */}
      {isHireModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#e7e5e4] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e7e5e4] pb-3">
              <h3 className="text-base font-black text-[#1c1917]">
                Jiwoo &amp; Co. 신규 직원 채용
              </h3>
              <button
                type="button"
                onClick={() => setIsHireModalOpen(false)}
                className="text-[#78716c] hover:text-[#1c1917]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleHireSubmit} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-bold text-[#44403c]">
                    이름 (호출명) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 나디자인"
                    value={hireForm.name}
                    onChange={(e) =>
                      setHireForm({ ...hireForm, name: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#44403c]">
                    영문 파일 ID (.md) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: nadesign"
                    value={hireForm.id}
                    onChange={(e) =>
                      setHireForm({ ...hireForm, id: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block font-bold text-[#44403c]">
                    부서 *
                  </label>
                  <input
                    type="text"
                    required
                    list="dept-options"
                    value={hireForm.department}
                    onChange={(e) =>
                      setHireForm({ ...hireForm, department: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                  />
                  <datalist id="dept-options">
                    {departments.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#44403c]">
                    소속 팀 *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 디자인팀"
                    value={hireForm.team}
                    onChange={(e) =>
                      setHireForm({ ...hireForm, team: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-[#44403c]">
                    직급 *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 대리"
                    value={hireForm.rank}
                    onChange={(e) =>
                      setHireForm({ ...hireForm, rank: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#44403c]">
                  전담 업무 *
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 앱 아이콘 및 브랜드 비주얼 제작"
                  value={hireForm.role}
                  onChange={(e) =>
                    setHireForm({ ...hireForm, role: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-[#44403c]">
                  작업 폴더 경로
                </label>
                <input
                  type="text"
                  value={hireForm.projectPath}
                  onChange={(e) =>
                    setHireForm({ ...hireForm, projectPath: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#d6d3d1] px-3 py-2 font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsHireModalOpen(false)}
                  className="rounded-lg border border-[#d6d3d1] px-4 py-2 font-bold"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-[#0f352d] px-4 py-2 font-extrabold text-white hover:bg-[#146c54]"
                >
                  책상 배정 및 .md 생성
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 2: QUICK USAGE GUIDE
         ========================================================= */}
      {isGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#e7e5e4] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e7e5e4] pb-3">
              <h3 className="text-base font-black text-[#1c1917]">
                Jiwoo &amp; Co. 오피스 사용 가이드
              </h3>
              <button
                type="button"
                onClick={() => setIsGuideOpen(false)}
                className="text-[#78716c] hover:text-[#1c1917]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#44403c]">
              <div className="rounded-xl border border-[#e7e5e4] bg-[#fafaf9] p-3.5">
                <div className="font-extrabold text-[#0f352d]">
                  1. 클릭 시 전신 실사 프로필 &amp; 서류철 동시 확인
                </div>
                <p className="mt-1">
                  사무실 책상이나 사원증을 클릭하면 <strong>전신 실사 사진</strong>(한 번 더 클릭 시 전체화면 확대)과 <strong>인수인계 서류철(.md)</strong>이 나란히 열립니다.
                </p>
              </div>

              <div className="rounded-xl border border-[#e7e5e4] bg-[#fafaf9] p-3.5">
                <div className="font-extrabold text-[#0f352d]">
                  2. 출근 호출 (새 대화창 시작 시)
                </div>
                <p className="mt-1">
                  <strong>[출근호출]</strong> 버튼을 눌러 새 대화창에{" "}
                  <code className="rounded bg-white px-1.5 py-0.5 font-bold text-[#146c54] ring-1 ring-[#d6d3d1]">
                    오하요 출근해
                  </code>
                  라고 입력하시면, 자기 <code className="font-mono">.md</code> 서류철을 읽고 대화창 제목까지 자동 세팅한 뒤 출근합니다.
                </p>
              </div>

              <div className="rounded-xl border border-[#e7e5e4] bg-[#fafaf9] p-3.5">
                <div className="font-extrabold text-[#0f352d]">
                  3. 퇴근 &amp; 대화창 자동 정리
                </div>
                <p className="mt-1">
                  대화가 길어지면{" "}
                  <code className="rounded bg-white px-1.5 py-0.5 font-bold text-[#1c1917] ring-1 ring-[#d6d3d1]">
                    퇴근하고 창 정리해
                  </code>
                  라고 지시하세요. 오늘 업무를 <code className="font-mono">.md</code>에 스스로 기록하고 기존 대화창을 깔끔하게 보관(Archive)합니다.
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setIsGuideOpen(false)}
                className="rounded-lg bg-[#0f352d] px-5 py-2 text-xs font-extrabold text-white"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
