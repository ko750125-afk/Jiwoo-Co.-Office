import { NextResponse } from "next/server";
import { deleteStaffMember, getStaffById, saveStaffMember, StaffStatus } from "@/lib/hq-store";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const member = await getStaffById(id);
  if (!member) {
    return NextResponse.json({ error: "직원을 찾을 수 없습니다." }, { status: 404 });
  }
  return NextResponse.json({ staff: member });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const existing = await getStaffById(id);
    if (!existing) {
      return NextResponse.json({ error: "직원을 찾을 수 없습니다." }, { status: 404 });
    }

    const body = await request.json();
    const updated = await saveStaffMember({
      id: existing.id,
      name: body.name !== undefined ? String(body.name).trim() : existing.name,
      rank: body.rank !== undefined ? String(body.rank).trim() : existing.rank,
      department:
        body.department !== undefined ? String(body.department).trim() : existing.department,
      team: body.team !== undefined ? String(body.team).trim() : existing.team,
      nationality:
        body.nationality !== undefined ? String(body.nationality).trim() : existing.nationality,
      role: body.role !== undefined ? String(body.role).trim() : existing.role,
      projectPath:
        body.projectPath !== undefined ? String(body.projectPath).trim() : existing.projectPath,
      status: (body.status as StaffStatus) || existing.status,
      currentTask:
        body.currentTask !== undefined ? String(body.currentTask).trim() : existing.currentTask,
      updatedAt: existing.updatedAt,
      order: body.order !== undefined ? Number(body.order) : existing.order,
      content: body.content !== undefined ? String(body.content) : existing.content,
    });

    return NextResponse.json({ staff: updated });
  } catch (error) {
    return NextResponse.json(
      { error: "인수인계서 저장에 실패했습니다.", detail: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const ok = await deleteStaffMember(id);
  if (!ok) {
    return NextResponse.json({ error: "삭제에 실패했습니다." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
