"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Check,
  CheckSquare,
  ClipboardCopy,
  Edit3,
  FileText,
  FolderOpen,
  HelpCircle,
  LayoutGrid,
  List,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Square,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import type { StaffMember, StaffStatus } from "@/lib/hq-store";

interface Props {
  initialStaff: StaffMember[];
  hqPath: string;
}

const DEFAULT_DEPTS = ["기획부", "개발부", "마케팅부", "재정부"];

const NATIONALITY_CODE: Record<string, string> = {
  한국: "KR",
  일본: "JP",
  중국: "CN",
  미국: "US",
};

function StatusBadge({ status }: { status: StaffStatus }) {
  if (status === "근무중") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86efac] bg-[#f0fdf4] px-2 py-0.5 text-[11px] font-medium text-[#16a34a]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
        근무중
      </span>
    );
  }
  if (status === "점검필요") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fde68a] bg-[#fffbeb] px-2 py-0.5 text-[11px] font-medium text-[#d97706]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#d97706]" />
        점검필요
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e5e5] bg-[#f5f5f5] px-2 py-0.5 text-[11px] font-medium text-[#525252]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#737373]" />
      대기중
    </span>
  );
}

export default function IntranetDashboard({ initialStaff, hqPath }: Props) {
  const [staffList, setStaffList] = useState<StaffMember[]>(initialStaff);
  const [selectedDept, setSelectedDept] = useState<string>("전체");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"org" | "table">("org");
  const [selectedId, setSelectedId] = useState<string>(
    initialStaff[0]?.id || ""
  );

  // Right inspector states
  const [docTab, setDocTab] = useState<"preview" | "edit">("preview");
  const [draftContent, setDraftContent] = useState<string>(
    initialStaff[0]?.content || ""
  );
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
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
  const [customOrderText, setCustomOrderText] = useState<string>("");

  // Modals & UI feedback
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

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const selectedMember = useMemo(
    () => staffList.find((s) => s.id === selectedId) || staffList[0] || null,
    [staffList, selectedId]
  );

  // Sync right pane drafts when selected employee changes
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
    setIsEditingProfile(false);
  }, [selectedMember?.id]);

  const fetchLatestStaff = useCallback(
    async (silent = false) => {
      if (!silent) setIsRefreshing(true);
      try {
        const res = await fetch("/api/staff", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const latest: StaffMember[] = data.staff || [];
        setStaffList(latest);

        if (docTab !== "edit" && !isEditingProfile) {
          const current = latest.find((s) => s.id === selectedId);
          if (current) {
            setDraftContent(current.content);
          }
        }
      } finally {
        if (!silent) setIsRefreshing(false);
      }
    },
    [docTab, isEditingProfile, selectedId]
  );

  // Poll every 12s when not actively editing so agent updates in chat appear automatically
  useEffect(() => {
    const interval = setInterval(() => {
      if (docTab !== "edit" && !isEditingProfile && !isHireModalOpen) {
        fetchLatestStaff(true);
      }
    }, 12000);
    return () => clearInterval(interval);
  }, [docTab, isEditingProfile, isHireModalOpen, fetchLatestStaff]);

  const departments = useMemo(() => {
    const extra = staffList
      .map((s) => s.department)
      .filter((d) => !DEFAULT_DEPTS.includes(d));
    return [...DEFAULT_DEPTS, ...Array.from(new Set(extra))];
  }, [staffList]);

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return staffList.filter((s) => {
      const matchDept = selectedDept === "전체" || s.department === selectedDept;
      if (!matchDept) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.team.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.currentTask.toLowerCase().includes(q) ||
        s.rank.toLowerCase().includes(q)
      );
    });
  }, [staffList, selectedDept, searchQuery]);

  const activeCount = useMemo(
    () => staffList.filter((s) => s.status === "근무중").length,
    [staffList]
  );

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} 복사 완료: "${text}"`);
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
      if (!res.ok) throw new Error("저장 오류");
      const data = await res.json();
      setStaffList((prev) =>
        prev.map((item) => (item.id === selectedMember.id ? data.staff : item))
      );
      setDocTab("preview");
      showToast(`${selectedMember.name} ${selectedMember.rank}의 인수인계서(.md)가 저장되었습니다.`);
    } catch {
      showToast("인수인계서 저장 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  }, [selectedMember, draftContent, showToast]);

  // Ctrl+S shortcut in markdown editor
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        if (docTab === "edit") {
          e.preventDefault();
          handleSaveContent();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [docTab, handleSaveContent]);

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
      setIsEditingProfile(false);
      showToast(`${data.staff.name} ${data.staff.rank} 인사정보가 파일에 반영되었습니다.`);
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
      showToast("체크리스트 상태가 .md 원본에 즉시 반영되었습니다.");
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
        showToast(data.error || "채용 등록 실패");
        return;
      }
      await fetchLatestStaff(true);
      setSelectedId(data.staff.id);
      setIsHireModalOpen(false);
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
      showToast(`${data.staff.department} ${data.staff.name} ${data.staff.rank} 신규 채용 및 .md 파일 생성 완료!`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteStaff = async () => {
    if (!selectedMember) return;
    const ok = window.confirm(
      `정말 [${selectedMember.department} ${selectedMember.team}] ${selectedMember.name} ${selectedMember.rank}의 인사기록(.md)을 삭제하시겠습니까?`
    );
    if (!ok) return;

    const res = await fetch(`/api/staff/${selectedMember.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const nextList = staffList.filter((s) => s.id !== selectedMember.id);
      setStaffList(nextList);
      setSelectedId(nextList[0]?.id || "");
      showToast("직원 기록이 삭제되고 조직도가 갱신되었습니다.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa] text-[#171717]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-2.5 rounded-md border border-[#171717] bg-[#171717] px-4 py-3 text-xs font-medium text-white shadow-lg">
          <Check className="h-4 w-4 shrink-0 text-[#4ade80]" />
          <span className="leading-relaxed">{toastMessage}</span>
        </div>
      )}

      {/* Top Corporate Header Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#e5e5e5] bg-white px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#171717] text-white">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight text-[#171717]">
                Jiwoo &amp; Co.
              </span>
              <span className="rounded border border-[#e5e5e5] bg-[#f5f5f5] px-1.5 py-0.5 text-[10px] font-semibold text-[#525252]">
                사내 인트라넷 · HQ
              </span>
            </div>
            <p className="text-[11px] text-[#737373]">
              본부 경로: <code className="font-mono">{hqPath}\hq-data</code>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-4 border-r border-[#e5e5e5] pr-4 text-xs text-[#525252] md:flex">
            <span>
              전체 인원 <strong className="font-semibold text-[#171717]">{staffList.length}명</strong>
            </span>
            <span>
              현재 근무중{" "}
              <strong className="font-semibold text-[#16a34a]">{activeCount}명</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => fetchLatestStaff(false)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#e5e5e5] bg-white px-2.5 py-1.5 text-xs font-medium text-[#404040] transition hover:bg-[#f5f5f5]"
            title="대화창에서 업데이트된 최신 .md 파일을 다시 불러옵니다"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            동기화
          </button>

          <button
            type="button"
            onClick={() => setIsGuideOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#e5e5e5] bg-white px-2.5 py-1.5 text-xs font-medium text-[#404040] transition hover:bg-[#f5f5f5]"
          >
            <HelpCircle className="h-3.5 w-3.5 text-[#2563eb]" />
            출퇴근 사용법
          </button>

          <button
            type="button"
            onClick={() => setIsHireModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
          >
            <Plus className="h-3.5 w-3.5" />
            신규 직원 채용
          </button>
        </div>
      </header>

      {/* Main 3-Column Enterprise Workspace */}
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Left Sidebar: Search & Department Filter */}
        <aside className="w-full shrink-0 border-b border-[#e5e5e5] bg-white p-4 lg:w-60 lg:border-b-0 lg:border-r">
          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#737373]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="이름, 팀, 업무 검색 (예: 정산)"
              className="w-full rounded-md border border-[#d4d4d4] bg-[#fafafa] py-1.5 pl-8 pr-3 text-xs text-[#171717] placeholder-[#737373] focus:border-[#2563eb] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
            부서 편제
          </div>

          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => setSelectedDept("전체")}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-medium transition ${
                selectedDept === "전체"
                  ? "bg-[#eff6ff] font-semibold text-[#2563eb]"
                  : "text-[#404040] hover:bg-[#f5f5f5]"
              }`}
            >
              <span className="flex items-center gap-2">
                <Users className="h-3.5 w-3.5" />
                전체 부서 보기
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 text-[11px] text-[#525252] ring-1 ring-[#e5e5e5]">
                {staffList.length}
              </span>
            </button>

            {departments.map((dept) => {
              const count = staffList.filter((s) => s.department === dept).length;
              if (count === 0) return null;
              const isSelected = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-medium transition ${
                    isSelected
                      ? "bg-[#eff6ff] font-semibold text-[#2563eb]"
                      : "text-[#404040] hover:bg-[#f5f5f5]"
                  }`}
                >
                  <span>{dept}</span>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[11px] text-[#525252] ring-1 ring-[#e5e5e5]">
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Quick Chief of Staff Callout */}
          <div className="mt-6 rounded-md border border-[#e5e5e5] bg-[#fafafa] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#171717]">
                누구한테 시킬지 애매할 때
              </span>
              <UserCheck className="h-3.5 w-3.5 text-[#2563eb]" />
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[#525252]">
              기획부 <strong>정리해 부장</strong>을 호출하면 전 직원 인수인계서를 확인해 담당자를 안내합니다.
            </p>
            <button
              type="button"
              onClick={() =>
                copyText(
                  "정리해 부장 출근해. 전 부서 인수인계 현황 브리핑해줘.",
                  "정리해 부장 호출문"
                )
              }
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded border border-[#d4d4d4] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#171717] transition hover:bg-[#f5f5f5]"
            >
              <ClipboardCopy className="h-3 w-3 text-[#2563eb]" />
              정리해 부장 브리핑 복사
            </button>
          </div>
        </aside>

        {/* Center Main View: Org Chart / Directory Table */}
        <main className="flex-1 overflow-y-auto p-5">
          {/* Sub-toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e5e5] pb-3.5">
            <div>
              <h1 className="text-base font-bold text-[#171717]">
                {selectedDept === "전체"
                  ? "Jiwoo & Co. 전사 조직도"
                  : `${selectedDept} 소속 팀 현황`}
              </h1>
              <p className="mt-0.5 text-xs text-[#525252]">
                직원을 클릭하면 우측에서 실시간 인수인계 노트(<code className="font-mono">.md</code>)를 확인하고 편집할 수 있습니다.
              </p>
            </div>

            <div className="inline-flex rounded-md border border-[#e5e5e5] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("org")}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition ${
                  viewMode === "org"
                    ? "bg-[#171717] text-white"
                    : "text-[#525252] hover:text-[#171717]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                조직도 뷰
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition ${
                  viewMode === "table"
                    ? "bg-[#171717] text-white"
                    : "text-[#525252] hover:text-[#171717]"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                명부 테이블
              </button>
            </div>
          </div>

          {viewMode === "org" ? (
            <div className="space-y-5">
              {/* CEO Top Node when showing whole org */}
              {selectedDept === "전체" && !searchQuery && (
                <div className="flex flex-col items-center">
                  <div className="rounded-md border border-[#171717] bg-[#171717] px-6 py-2.5 text-center text-white">
                    <div className="text-[10px] font-medium uppercase tracking-widest text-[#a3a3a3]">
                      Chief Executive Officer
                    </div>
                    <div className="mt-0.5 text-sm font-bold">
                      대표님 (Jiwoo &amp; Co.)
                    </div>
                  </div>
                  <div className="h-5 w-px bg-[#d4d4d4]" />
                  <div className="h-px w-3/4 bg-[#d4d4d4]" />
                </div>
              )}

              {/* 4 Department Pillars */}
              <div
                className={`grid gap-4 ${
                  selectedDept === "전체"
                    ? "grid-cols-1 md:grid-cols-2 2xl:grid-cols-4"
                    : "grid-cols-1 md:grid-cols-2"
                }`}
              >
                {departments.map((dept) => {
                  const deptMembers = filteredStaff.filter(
                    (s) => s.department === dept
                  );
                  if (deptMembers.length === 0) return null;

                  return (
                    <section
                      key={dept}
                      className="flex flex-col rounded-md border border-[#e5e5e5] bg-white"
                    >
                      {/* Department Column Header */}
                      <div className="flex items-center justify-between border-b border-[#e5e5e5] bg-[#f5f5f5] px-3.5 py-2.5">
                        <span className="text-xs font-bold text-[#171717]">
                          {dept}
                        </span>
                        <span className="text-[11px] font-medium text-[#525252]">
                          {deptMembers.length}개 팀
                        </span>
                      </div>

                      {/* Team / Staff Interactive Rows */}
                      <div className="divide-y divide-[#e5e5e5]">
                        {deptMembers.map((member) => {
                          const isActiveSelection =
                            selectedMember?.id === member.id;
                          const natCode =
                            NATIONALITY_CODE[member.nationality] ||
                            member.nationality;

                          return (
                            <div
                              key={member.id}
                              onClick={() => setSelectedId(member.id)}
                              className={`cursor-pointer p-3.5 transition ${
                                isActiveSelection
                                  ? "bg-[#eff6ff] ring-1 ring-inset ring-[#2563eb]"
                                  : "hover:bg-[#fafafa]"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="rounded bg-[#f5f5f5] px-1.5 py-0.5 text-[11px] font-semibold text-[#404040] ring-1 ring-[#e5e5e5]">
                                  {member.team}
                                </span>
                                <StatusBadge status={member.status} />
                              </div>

                              <div className="mt-2 flex items-baseline justify-between">
                                <div className="flex items-baseline gap-1.5">
                                  <span className="text-sm font-bold text-[#171717]">
                                    {member.name}
                                  </span>
                                  <span className="text-xs font-medium text-[#525252]">
                                    {member.rank}
                                  </span>
                                </div>
                                <span className="font-mono text-[10px] font-semibold text-[#737373]">
                                  {natCode}
                                </span>
                              </div>

                              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#525252]">
                                {member.role}
                              </p>

                              <div className="mt-2.5 rounded border border-[#e5e5e5] bg-[#fafafa] px-2.5 py-1.5">
                                <div className="text-[10px] font-semibold text-[#737373]">
                                  최근 진행 / 대기 업무
                                </div>
                                <p className="mt-0.5 line-clamp-2 text-[11px] text-[#262626]">
                                  {member.currentTask}
                                </p>
                              </div>

                              <div className="mt-2.5 flex items-center justify-between gap-2">
                                <span className="font-mono text-[10px] text-[#737373]">
                                  staff/{member.id}.md
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyText(
                                      `${member.name} 출근해`,
                                      `${member.name} ${member.rank} 출근 명령어`
                                    );
                                  }}
                                  className="inline-flex items-center gap-1 rounded border border-[#d4d4d4] bg-white px-2 py-1 text-[11px] font-semibold text-[#171717] transition hover:border-[#2563eb] hover:text-[#2563eb]"
                                >
                                  <LogIn className="h-3 w-3" />
                                  출근 복사
                                </button>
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
          ) : (
            /* Directory Table View */
            <div className="overflow-x-auto rounded-md border border-[#e5e5e5] bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e5e5e5] bg-[#f5f5f5] text-[11px] font-semibold text-[#525252]">
                    <th className="px-3.5 py-2.5">부서 / 팀</th>
                    <th className="px-3.5 py-2.5">이름 · 직급</th>
                    <th className="px-3.5 py-2.5">국적</th>
                    <th className="px-3.5 py-2.5">전담 업무 및 현재 상태</th>
                    <th className="px-3.5 py-2.5">상태</th>
                    <th className="px-3.5 py-2.5 text-right">빠른 호출</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5e5]">
                  {filteredStaff.map((member) => {
                    const isSelected = selectedMember?.id === member.id;
                    return (
                      <tr
                        key={member.id}
                        onClick={() => setSelectedId(member.id)}
                        className={`cursor-pointer transition ${
                          isSelected ? "bg-[#eff6ff]" : "hover:bg-[#fafafa]"
                        }`}
                      >
                        <td className="px-3.5 py-3 align-top">
                          <div className="font-semibold text-[#171717]">
                            {member.department}
                          </div>
                          <div className="text-[11px] text-[#525252]">
                            {member.team}
                          </div>
                        </td>
                        <td className="px-3.5 py-3 align-top">
                          <span className="font-bold text-[#171717]">
                            {member.name}
                          </span>{" "}
                          <span className="text-[#525252]">{member.rank}</span>
                          <div className="font-mono text-[10px] text-[#737373]">
                            {member.id}.md
                          </div>
                        </td>
                        <td className="px-3.5 py-3 align-top text-[#525252]">
                          {member.nationality}
                        </td>
                        <td className="max-w-md px-3.5 py-3 align-top">
                          <div className="font-medium text-[#171717]">
                            {member.role}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#525252]">
                            현황: {member.currentTask}
                          </div>
                        </td>
                        <td className="px-3.5 py-3 align-top">
                          <StatusBadge status={member.status} />
                        </td>
                        <td className="px-3.5 py-3 text-right align-top">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyText(
                                `${member.name} 출근해`,
                                `${member.name} 출근 명령어`
                              );
                            }}
                            className="inline-flex items-center gap-1 rounded border border-[#d4d4d4] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#171717] hover:border-[#2563eb] hover:text-[#2563eb]"
                          >
                            <ClipboardCopy className="h-3 w-3" />
                            출근 복사
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </main>

        {/* Right Inspector: Employee Personnel Card & Live Markdown Handover Editor */}
        {selectedMember && (
          <aside className="flex w-full shrink-0 flex-col border-t border-[#e5e5e5] bg-white lg:w-[440px] xl:w-[490px] lg:border-l lg:border-t-0">
            {/* Employee Header */}
            <div className="border-b border-[#e5e5e5] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#f5f5f5] px-2 py-0.5 text-[11px] font-semibold text-[#404040] ring-1 ring-[#e5e5e5]">
                      {selectedMember.department} · {selectedMember.team}
                    </span>
                    <StatusBadge status={selectedMember.status} />
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-[#171717]">
                    {selectedMember.name}{" "}
                    <span className="text-sm font-medium text-[#525252]">
                      {selectedMember.rank}
                    </span>
                    <span className="ml-2 text-xs font-normal text-[#737373]">
                      ({selectedMember.nationality})
                    </span>
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                    {selectedMember.role}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditingProfile((v) => !v)}
                  className="inline-flex items-center gap-1 rounded border border-[#e5e5e5] bg-white px-2.5 py-1.5 text-xs font-medium text-[#404040] hover:bg-[#f5f5f5]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  {isEditingProfile ? "닫기" : "인사수정"}
                </button>
              </div>

              {/* Project Path Row */}
              <div className="mt-3 flex items-center justify-between gap-2 rounded border border-[#e5e5e5] bg-[#fafafa] px-2.5 py-1.5 text-[11px]">
                <div className="flex min-w-0 items-center gap-1.5 text-[#525252]">
                  <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[#737373]" />
                  <span className="truncate font-mono">
                    {selectedMember.projectPath}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyText(selectedMember.projectPath, "담당 프로젝트 경로")
                  }
                  className="shrink-0 text-[11px] font-semibold text-[#2563eb] hover:underline"
                >
                  경로복사
                </button>
              </div>

              {/* Inline Profile Edit Form */}
              {isEditingProfile && (
                <form
                  onSubmit={handleSaveProfile}
                  className="mt-3 space-y-2.5 rounded-md border border-[#bfdbfe] bg-[#eff6ff]/50 p-3 text-xs"
                >
                  <div className="font-semibold text-[#171717]">
                    인사기록 및 담당 경로 수정
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-[#525252]">
                        이름 (호출명)
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.name}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, name: e.target.value })
                        }
                        className="w-full rounded border border-[#d4d4d4] bg-white px-2 py-1"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-[#525252]">
                        직급
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.rank}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, rank: e.target.value })
                        }
                        className="w-full rounded border border-[#d4d4d4] bg-white px-2 py-1"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-[#525252]">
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
                        className="w-full rounded border border-[#d4d4d4] bg-white px-2 py-1"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-[#525252]">
                        소속 팀
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.team}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, team: e.target.value })
                        }
                        className="w-full rounded border border-[#d4d4d4] bg-white px-2 py-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-[#525252]">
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
                        className="w-full rounded border border-[#d4d4d4] bg-white px-2 py-1"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-[#525252]">
                        근무 상태
                      </label>
                      <select
                        value={profileForm.status}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            status: e.target.value as StaffStatus,
                          })
                        }
                        className="w-full rounded border border-[#d4d4d4] bg-white px-2 py-1"
                      >
                        <option value="대기중">대기중</option>
                        <option value="근무중">근무중</option>
                        <option value="점검필요">점검필요</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] text-[#525252]">
                      전담 업무 설명
                    </label>
                    <input
                      type="text"
                      value={profileForm.role}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, role: e.target.value })
                      }
                      className="w-full rounded border border-[#d4d4d4] bg-white px-2 py-1"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] text-[#525252]">
                      담당 프로젝트 폴더 경로 (projectPath)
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
                      className="w-full rounded border border-[#d4d4d4] bg-white px-2 py-1 font-mono"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] text-[#525252]">
                      현재 진행 업무 한 줄 요약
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
                      className="w-full rounded border border-[#d4d4d4] bg-white px-2 py-1"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={handleDeleteStaff}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#dc2626] hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      직원 삭제
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="rounded border border-[#d4d4d4] bg-white px-2.5 py-1 font-medium"
                      >
                        취소
                      </button>
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="rounded bg-[#2563eb] px-3 py-1 font-semibold text-white hover:bg-[#1d4ed8]"
                      >
                        저장
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* One-Click Chat Command Dispatch Box */}
              <div className="mt-3 rounded-md border border-[#e5e5e5] bg-[#fafafa] p-3">
                <div className="text-[11px] font-semibold text-[#171717]">
                  안티그래비티 대화창 출퇴근 지시 복사
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `${selectedMember.name} 출근해`,
                        "새 대화창 출근 호출문"
                      )
                    }
                    className="flex items-center justify-center gap-1.5 rounded bg-[#2563eb] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8]"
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
                    className="flex items-center justify-center gap-1.5 rounded border border-[#d4d4d4] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#171717] transition hover:bg-[#f5f5f5]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    퇴근 + 창정리 복사
                  </button>
                </div>

                {/* Custom Task Order Builder */}
                <div className="mt-2 flex gap-1.5">
                  <input
                    type="text"
                    value={customOrderText}
                    onChange={(e) => setCustomOrderText(e.target.value)}
                    placeholder={`${selectedMember.name}에게 바로 시킬 업무 입력...`}
                    className="flex-1 rounded border border-[#d4d4d4] bg-white px-2.5 py-1.5 text-xs text-[#171717] placeholder-[#737373] focus:border-[#2563eb] focus:outline-none"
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
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-[#171717] bg-[#171717] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#262626]"
                  >
                    <Send className="h-3 w-3" />
                    지시문 복사
                  </button>
                </div>
              </div>
            </div>

            {/* Markdown Handover Document Tabs */}
            <div className="flex items-center justify-between border-b border-[#e5e5e5] bg-[#fafafa] px-4 py-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#171717]">
                <FileText className="h-3.5 w-3.5 text-[#2563eb]" />
                인수인계 노트 (<code className="font-mono">{selectedMember.id}.md</code>)
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDocTab("preview")}
                  className={`rounded px-2.5 py-1 text-xs font-medium ${
                    docTab === "preview"
                      ? "bg-[#171717] text-white"
                      : "text-[#525252] hover:bg-[#e5e5e5]/60"
                  }`}
                >
                  문서 보기
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftContent(selectedMember.content);
                    setDocTab("edit");
                  }}
                  className={`rounded px-2.5 py-1 text-xs font-medium ${
                    docTab === "edit"
                      ? "bg-[#171717] text-white"
                      : "text-[#525252] hover:bg-[#e5e5e5]/60"
                  }`}
                >
                  직접 편집 (.md)
                </button>
              </div>
            </div>

            {/* Markdown Body Viewer / Editor */}
            <div className="flex-1 overflow-y-auto p-4">
              {docTab === "preview" ? (
                <div className="space-y-2 text-xs leading-relaxed text-[#262626]">
                  {selectedMember.content.split("\n").map((line, idx) => {
                    const trimmed = line.trim();
                    if (!trimmed) {
                      return <div key={idx} className="h-1.5" />;
                    }
                    if (trimmed.startsWith("## ")) {
                      return (
                        <h3
                          key={idx}
                          className="mt-4 border-b border-[#e5e5e5] pb-1 text-xs font-bold text-[#171717] first:mt-0"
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
                          className="flex w-full items-start gap-2 rounded px-1.5 py-1 text-left transition hover:bg-[#f5f5f5]"
                        >
                          <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#737373]" />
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
                          className="flex w-full items-start gap-2 rounded px-1.5 py-1 text-left text-[#737373] line-through transition hover:bg-[#f5f5f5]"
                        >
                          <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16a34a]" />
                          <span>{trimmed.replace(/^- \[[xX]\]\s+/, "")}</span>
                        </button>
                      );
                    }
                    if (trimmed.startsWith("- ")) {
                      return (
                        <div key={idx} className="flex items-start gap-2 pl-1.5">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#525252]" />
                          <span>
                            {trimmed
                              .replace(/^-\s+/, "")
                              .replace(/\*\*(.*?)\*\*/g, "$1")}
                          </span>
                        </div>
                      );
                    }
                    if (/^\d+\.\s+/.test(trimmed)) {
                      return (
                        <div key={idx} className="pl-2 text-[#262626]">
                          {trimmed.replace(/\*\*(.*?)\*\*/g, "$1")}
                        </div>
                      );
                    }
                    return (
                      <p key={idx} className="text-[#404040]">
                        {trimmed.replace(/\*\*(.*?)\*\*/g, "$1")}
                      </p>
                    );
                  })}
                </div>
              ) : (
                <div className="flex h-full flex-col gap-2.5">
                  <textarea
                    value={draftContent}
                    onChange={(e) => setDraftContent(e.target.value)}
                    rows={18}
                    className="w-full flex-1 rounded-md border border-[#d4d4d4] bg-[#fafafa] p-3 font-mono text-xs leading-relaxed text-[#171717] focus:border-[#2563eb] focus:bg-white focus:outline-none"
                    placeholder="인수인계 마크다운 내용을 입력하세요..."
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[#737373]">
                      단축키 <kbd className="rounded border px-1">Ctrl + S</kbd> 저장 지원
                    </span>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={handleSaveContent}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#2563eb] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1d4ed8]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {isSaving ? "저장 중..." : "파일에 저장 (.md)"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Inspector Footer: Exact File Path & Timestamp */}
            <div className="flex items-center justify-between border-t border-[#e5e5e5] bg-[#fafafa] px-4 py-2.5 text-[11px] text-[#737373]">
              <span>최종 갱신: {selectedMember.updatedAt || "-"}</span>
              <button
                type="button"
                onClick={() =>
                  copyText(selectedMember.filePath, "인수인계 .md 파일 절대경로")
                }
                className="font-semibold text-[#404040] hover:text-[#2563eb] hover:underline"
              >
                .md 파일 경로 복사
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Modal 1: Hire New Employee */}
      {isHireModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-md border border-[#e5e5e5] bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e5e5e5] pb-3">
              <h3 className="text-sm font-bold text-[#171717]">
                Jiwoo &amp; Co. 신규 AI 직원 채용
              </h3>
              <button
                type="button"
                onClick={() => setIsHireModalOpen(false)}
                className="text-[#737373] hover:text-[#171717]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleHireSubmit} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-medium text-[#404040]">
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
                    className="w-full rounded border border-[#d4d4d4] px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-[#404040]">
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
                    className="w-full rounded border border-[#d4d4d4] px-2.5 py-1.5 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block font-medium text-[#404040]">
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
                    className="w-full rounded border border-[#d4d4d4] px-2.5 py-1.5"
                  />
                  <datalist id="dept-options">
                    {departments.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-[#404040]">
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
                    className="w-full rounded border border-[#d4d4d4] px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-[#404040]">
                    직급 *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 대리 / 팀장"
                    value={hireForm.rank}
                    onChange={(e) =>
                      setHireForm({ ...hireForm, rank: e.target.value })
                    }
                    className="w-full rounded border border-[#d4d4d4] px-2.5 py-1.5"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-[#404040]">
                  전담 업무 설명 *
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 앱 아이콘·썸네일 및 브랜드 에셋 제작 전담"
                  value={hireForm.role}
                  onChange={(e) =>
                    setHireForm({ ...hireForm, role: e.target.value })
                  }
                  className="w-full rounded border border-[#d4d4d4] px-2.5 py-1.5"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-[#404040]">
                  연결할 작업 폴더 경로
                </label>
                <input
                  type="text"
                  value={hireForm.projectPath}
                  onChange={(e) =>
                    setHireForm({ ...hireForm, projectPath: e.target.value })
                  }
                  className="w-full rounded border border-[#d4d4d4] px-2.5 py-1.5 font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsHireModalOpen(false)}
                  className="rounded border border-[#d4d4d4] px-3 py-1.5 font-medium"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded bg-[#2563eb] px-4 py-1.5 font-semibold text-white hover:bg-[#1d4ed8]"
                >
                  채용 및 .md 생성
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Quick Usage Guide */}
      {isGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-md border border-[#e5e5e5] bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e5e5e5] pb-3">
              <h3 className="text-sm font-bold text-[#171717]">
                Jiwoo &amp; Co. 대화창 출퇴근 &amp; 인수인계 사용 가이드
              </h3>
              <button
                type="button"
                onClick={() => setIsGuideOpen(false)}
                className="text-[#737373] hover:text-[#171717]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#404040]">
              <div className="rounded border border-[#e5e5e5] bg-[#fafafa] p-3">
                <div className="font-bold text-[#171717]">
                  1. 새 대화창에서 직원 출근시키기 (3초 인수인계)
                </div>
                <p className="mt-1">
                  안티그래비티 새 대화창을 열고{" "}
                  <code className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#2563eb] ring-1 ring-[#e5e5e5]">
                    오하요 출근해
                  </code>{" "}
                  또는{" "}
                  <code className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#2563eb] ring-1 ring-[#e5e5e5]">
                    돈세라 출근해
                  </code>
                  라고만 입력하세요. 에이전트가 자동으로 해당 직원의{" "}
                  <code className="font-mono">.md</code> 파일을 읽고 지난 작업을 이어받으며, 대화창 제목도{" "}
                  <strong>[개발1팀] 오하요 팀장 · 일본어 PWA</strong>처럼 자동 변경합니다.
                </p>
              </div>

              <div className="rounded border border-[#e5e5e5] bg-[#fafafa] p-3">
                <div className="font-bold text-[#171717]">
                  2. 대화가 길어졌을 때 퇴근 &amp; 창 정리하기
                </div>
                <p className="mt-1">
                  컨텍스트가 많이 찼다면{" "}
                  <code className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#171717] ring-1 ring-[#e5e5e5]">
                    퇴근하고 창 정리해
                  </code>
                  라고 말씀하세요. 오늘 결정한 중요 내용과 다음 할 일을{" "}
                  <code className="font-mono">.md</code> 파일에 스스로 기록한 뒤, 꽉 찬 대화창을 보관(Archive) 처리하여 왼쪽 목록을 깔끔하게 비워줍니다.
                </p>
              </div>

              <div className="rounded border border-[#e5e5e5] bg-[#fafafa] p-3">
                <div className="font-bold text-[#171717]">
                  3. 누구에게 시켰는지 헷갈릴 때
                </div>
                <p className="mt-1">
                  본 인트라넷 화면에서 검색하거나, 아무 대화창에서나{" "}
                  <code className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#171717] ring-1 ring-[#e5e5e5]">
                    정리해 부장 출근해. 전체 진행 상황 브리핑해줘
                  </code>
                  라고 시키시면 11명 전 직원의 노트를 읽고 한눈에 보고합니다.
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setIsGuideOpen(false)}
                className="rounded bg-[#171717] px-4 py-1.5 text-xs font-semibold text-white"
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
