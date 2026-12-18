import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getStaffById } from "@/lib/hq-store";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "");
    const existing = await getStaffById(safeId);
    if (!existing) {
      return NextResponse.json({ error: "직원을 찾을 수 없습니다." }, { status: 404 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const kind = String(formData.get("kind") || "work") === "hobby" ? "hobby" : "work";

    if (!file) {
      return NextResponse.json({ error: "업로드할 이미지 파일이 없습니다." }, { status: 400 });
    }

    const origExt = (file.name.split(".").pop() || "jpg").toLowerCase();
    const ext = ["png", "webp", "jpg", "jpeg"].includes(origExt)
      ? origExt === "jpeg"
        ? "jpg"
        : origExt
      : "jpg";

    const avatarsDir = path.join(process.cwd(), "public", "avatars");
    await fs.mkdir(avatarsDir, { recursive: true });

    // Remove previous variants of same kind (jpg/png/webp) so resolveStaffAvatars picks the newly uploaded file cleanly
    for (const candidateExt of ["jpg", "png", "webp"]) {
      try {
        await fs.unlink(path.join(avatarsDir, `${safeId}-${kind}.${candidateExt}`));
      } catch {
        // ignore if not present
      }
    }

    const targetPath = path.join(avatarsDir, `${safeId}-${kind}.${ext}`);
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(targetPath, buffer);

    // Also archive a copy in hq-data/approved-casting for safekeeping
    const vaultDir = path.join(process.cwd(), "hq-data", "approved-casting");
    await fs.mkdir(vaultDir, { recursive: true });
    await fs.writeFile(path.join(vaultDir, `${safeId}_custom_${kind}.${ext}`), buffer);

    const refreshed = await getStaffById(safeId);
    return NextResponse.json({ staff: refreshed });
  } catch (error) {
    return NextResponse.json(
      { error: "이미지 업로드 저장에 실패했습니다.", detail: String(error) },
      { status: 500 }
    );
  }
}
