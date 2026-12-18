import { NextResponse } from "next/server";
import { getAllStaff, saveStaffMember, StaffStatus } from "@/lib/hq-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const staff = await getAllStaff();
    return NextResponse.json({
      companyName: "Jiwoo & Co.",
      hqPath: process.cwd(),
      staff,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "사내 인사 데이터를 불러오지 못했습니다.", detail: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawId = String(body.id || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    const name = String(body.name || "").trim();

    if (!rawId || !name) {
      return NextResponse.json(
        { error: "영문 파일 ID와 직원 이름은 필수입니다." },
        { status: 400 }
      );
    }

    const existing = await getAllStaff();
    if (existing.some((s) => s.id === rawId)) {
      return NextResponse.json(
        { error: `이미 존재하는 직원 ID(${rawId})입니다.` },
        { status: 409 }
      );
    }

    const rank = String(body.rank || "대리").trim();
    const department = String(body.department || "기획부").trim();
    const team = String(body.team || "신규팀").trim();
    const nationality = String(body.nationality || "한국").trim();
    const role = String(body.role || "신규 전담 업무").trim();
    const projectPath = String(body.projectPath || "D:\\000_New Projects").trim();

    const defaultContent = `## 1. 담당 미션 및 페르소나
- **소속 / 직급:** ${department} ${team} **${name} ${rank}**
- **핵심 책임:** ${role}

## 2. 현재 진행 중인 업무 (In Progress)
- [ ] 초기 업무 범위 및 프로젝트 폴더 연결 확인

## 3. 중요 결정 사항 & 핵심 메모 (Key Memory)
- 작업 중 확정된 규칙, 파일 경로, 주의사항을 이 섹션에 누적 기록할 것.

## 4. 다음 출근 시 바로 할 일 (Next Action)
- 대표님께 첫 업무 지시를 확인하고 우선순위를 세팅할 것.

## 5. 최근 퇴근 일지 (Work History)
- **신규 채용:** Jiwoo & Co. ${department} ${team} 배정 완료.`;

    const created = await saveStaffMember({
      id: rawId,
      name,
      rank,
      department,
      team,
      nationality,
      role,
      projectPath,
      status: "대기중" as StaffStatus,
      currentTask: `${team} 신규 배정 및 첫 업무 대기`,
      updatedAt: "",
      order: existing.length + 1,
      content: body.content ? String(body.content) : defaultContent,
    });

    return NextResponse.json({ staff: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "신규 직원 등록에 실패했습니다.", detail: String(error) },
      { status: 500 }
    );
  }
}
