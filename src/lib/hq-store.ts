import fs from "fs/promises";
import path from "path";
import matter from "gray-matter";

export type StaffStatus = "근무중" | "대기중" | "점검필요";

export interface StaffMember {
  id: string;
  name: string;
  rank: string;
  department: string;
  team: string;
  nationality: string;
  role: string;
  projectPath: string;
  status: StaffStatus;
  currentTask: string;
  updatedAt: string;
  order: number;
  avatar: string;
  hobbyAvatar: string;
  content: string;
  filePath: string;
}

export const DEPT_ORDER = ["기획부", "개발부", "디자인부", "마케팅부", "재정부"];

const IS_VERCEL = Boolean(process.env.VERCEL);
const BUNDLED_HQ_ROOT = path.join(process.cwd(), "hq-data");
const BUNDLED_STAFF_DIR = path.join(BUNDLED_HQ_ROOT, "staff");
const TMP_HQ_ROOT = "/tmp/jiwoo-hq-data";
const TMP_STAFF_DIR = path.join(TMP_HQ_ROOT, "staff");
const PUBLIC_AVATARS_DIR = path.join(process.cwd(), "public", "avatars");

const BUILTIN_AVATAR_STAFF = new Set([
  "jeongrihae",
  "guchulsi",
  "ohayo",
  "nihao",
  "hello",
  "hansejong",
  "hwanggeumbi",
  "honggwanggo",
  "yugudok",
  "insuta",
  "burogu",
  "donsera",
]);

export function formatKstNow(): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const yyyy = kst.getUTCFullYear();
  const mm = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(kst.getUTCDate()).padStart(2, "0");
  const hh = String(kst.getUTCHours()).padStart(2, "0");
  const min = String(kst.getUTCMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

async function ensureReadDir(): Promise<string> {
  if (IS_VERCEL) {
    try {
      await fs.access(TMP_STAFF_DIR);
      return TMP_STAFF_DIR;
    } catch {
      return BUNDLED_STAFF_DIR;
    }
  }
  await fs.mkdir(BUNDLED_STAFF_DIR, { recursive: true });
  return BUNDLED_STAFF_DIR;
}

async function ensureWriteDir(): Promise<{ staffDir: string; orgPath: string }> {
  if (IS_VERCEL) {
    try {
      await fs.access(TMP_STAFF_DIR);
    } catch {
      await fs.mkdir(TMP_STAFF_DIR, { recursive: true });
      try {
        const files = await fs.readdir(BUNDLED_STAFF_DIR);
        for (const f of files) {
          if (f.endsWith(".md")) {
            await fs.copyFile(
              path.join(BUNDLED_STAFF_DIR, f),
              path.join(TMP_STAFF_DIR, f)
            );
          }
        }
      } catch {
        // ignore if empty
      }
    }
    return {
      staffDir: TMP_STAFF_DIR,
      orgPath: path.join(TMP_HQ_ROOT, "ORG_CHART.md"),
    };
  }

  await fs.mkdir(BUNDLED_STAFF_DIR, { recursive: true });
  return {
    staffDir: BUNDLED_STAFF_DIR,
    orgPath: path.join(BUNDLED_HQ_ROOT, "ORG_CHART.md"),
  };
}

async function resolveFirstExisting(candidates: string[]): Promise<string> {
  for (const filename of candidates) {
    try {
      const stat = await fs.stat(path.join(PUBLIC_AVATARS_DIR, filename));
      return `/avatars/${filename}?v=${Math.floor(stat.mtimeMs)}`;
    } catch {
      // try next candidate
    }
  }
  return "";
}

async function resolveStaffAvatars(
  id: string,
  explicitWork?: string,
  explicitHobby?: string
): Promise<{ avatar: string; hobbyAvatar: string }> {
  let work =
    explicitWork ||
    (await resolveFirstExisting([
      `${id}-work.jpg`,
      `${id}-work.png`,
      `${id}-work.webp`,
      `${id}-full.jpg`,
      `${id}-full.png`,
      `${id}.jpg`,
      `${id}.png`,
    ]));

  let hobby =
    explicitHobby ||
    (await resolveFirstExisting([
      `${id}-hobby.jpg`,
      `${id}-hobby.png`,
      `${id}-hobby.webp`,
    ]));

  // On Vercel Serverless, public/ static assets live on the Edge CDN rather than /var/task/public
  if (!work && BUILTIN_AVATAR_STAFF.has(id)) {
    work = `/avatars/${id}-work.jpg`;
  }
  if (!hobby && BUILTIN_AVATAR_STAFF.has(id)) {
    hobby = `/avatars/${id}-hobby.jpg`;
  }

  return { avatar: work, hobbyAvatar: hobby || work };
}

export async function getAllStaff(): Promise<StaffMember[]> {
  const activeStaffDir = await ensureReadDir();
  const files = await fs.readdir(activeStaffDir);
  const mdFiles = files.filter((f) => f.endsWith(".md"));

  const members: StaffMember[] = [];

  for (const file of mdFiles) {
    const fullPath = path.join(activeStaffDir, file);
    const raw = await fs.readFile(fullPath, "utf-8");
    const parsed = matter(raw);
    const id = String(parsed.data.id || file.replace(/\.md$/, ""));
    const { avatar, hobbyAvatar } = await resolveStaffAvatars(
      id,
      parsed.data.avatar ? String(parsed.data.avatar) : undefined,
      parsed.data.hobbyAvatar ? String(parsed.data.hobbyAvatar) : undefined
    );

    members.push({
      id,
      name: String(parsed.data.name || id),
      rank: String(parsed.data.rank || "담당"),
      department: String(parsed.data.department || "기획부"),
      team: String(parsed.data.team || "소속팀"),
      nationality: String(parsed.data.nationality || "한국"),
      role: String(parsed.data.role || ""),
      projectPath: String(parsed.data.projectPath || "D:\\000_New Projects"),
      status: (parsed.data.status as StaffStatus) || "대기중",
      currentTask: String(parsed.data.currentTask || "대기 중"),
      updatedAt: String(parsed.data.updatedAt || ""),
      order: Number(parsed.data.order ?? 99),
      avatar,
      hobbyAvatar,
      content: parsed.content.trim(),
      filePath: path.join(BUNDLED_STAFF_DIR, file),
    });
  }

  members.sort((a, b) => {
    const deptA = DEPT_ORDER.indexOf(a.department);
    const deptB = DEPT_ORDER.indexOf(b.department);
    const rankA = deptA === -1 ? 99 : deptA;
    const rankB = deptB === -1 ? 99 : deptB;
    if (rankA !== rankB) return rankA - rankB;
    return a.order - b.order;
  });

  return members;
}

export async function getStaffById(id: string): Promise<StaffMember | null> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "");
  const activeStaffDir = await ensureReadDir();
  const fullPath = path.join(activeStaffDir, `${safeId}.md`);
  try {
    const raw = await fs.readFile(fullPath, "utf-8");
    const parsed = matter(raw);
    const { avatar, hobbyAvatar } = await resolveStaffAvatars(
      safeId,
      parsed.data.avatar ? String(parsed.data.avatar) : undefined,
      parsed.data.hobbyAvatar ? String(parsed.data.hobbyAvatar) : undefined
    );
    return {
      id: safeId,
      name: String(parsed.data.name || safeId),
      rank: String(parsed.data.rank || "담당"),
      department: String(parsed.data.department || "기획부"),
      team: String(parsed.data.team || "소속팀"),
      nationality: String(parsed.data.nationality || "한국"),
      role: String(parsed.data.role || ""),
      projectPath: String(parsed.data.projectPath || "D:\\000_New Projects"),
      status: (parsed.data.status as StaffStatus) || "대기중",
      currentTask: String(parsed.data.currentTask || "대기 중"),
      updatedAt: String(parsed.data.updatedAt || ""),
      order: Number(parsed.data.order ?? 99),
      avatar,
      hobbyAvatar,
      content: parsed.content.trim(),
      filePath: path.join(BUNDLED_STAFF_DIR, `${safeId}.md`),
    };
  } catch {
    return null;
  }
}

export async function saveStaffMember(
  member: Omit<StaffMember, "filePath" | "avatar" | "hobbyAvatar"> & {
    avatar?: string;
    hobbyAvatar?: string;
  }
): Promise<StaffMember> {
  const { staffDir } = await ensureWriteDir();
  const safeId = member.id.replace(/[^a-zA-Z0-9_-]/g, "");
  const fullPath = path.join(staffDir, `${safeId}.md`);
  const updatedAt = formatKstNow();

  const frontmatter: Record<string, unknown> = {
    id: safeId,
    name: member.name,
    rank: member.rank,
    department: member.department,
    team: member.team,
    nationality: member.nationality,
    role: member.role,
    projectPath: member.projectPath,
    status: member.status,
    currentTask: member.currentTask,
    updatedAt,
    order: member.order,
  };

  if (member.avatar) frontmatter.avatar = member.avatar;
  if (member.hobbyAvatar) frontmatter.hobbyAvatar = member.hobbyAvatar;

  const fileOutput = matter.stringify(`\n${member.content.trim()}\n`, frontmatter);
  await fs.writeFile(fullPath, fileOutput, "utf-8");
  await syncOrgChartMarkdown();

  const { avatar, hobbyAvatar } = await resolveStaffAvatars(
    safeId,
    member.avatar,
    member.hobbyAvatar
  );

  return {
    ...member,
    id: safeId,
    updatedAt,
    avatar,
    hobbyAvatar,
    filePath: path.join(BUNDLED_STAFF_DIR, `${safeId}.md`),
  };
}

export async function deleteStaffMember(id: string): Promise<boolean> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "");
  const { staffDir } = await ensureWriteDir();
  const fullPath = path.join(staffDir, `${safeId}.md`);
  try {
    await fs.unlink(fullPath);
    await syncOrgChartMarkdown();
    return true;
  } catch {
    return false;
  }
}

export async function syncOrgChartMarkdown(): Promise<void> {
  const { orgPath } = await ensureWriteDir();
  const staff = await getAllStaff();
  const today = formatKstNow().split(" ")[0];
  const deptSet = Array.from(new Set(staff.map((s) => s.department)));

  const rows = staff
    .map(
      (s) =>
        `| **${s.department}** | ${s.team} | **${s.name}** | ${s.rank} | ${s.nationality} | ${s.role} | \`staff/${s.id}.md\` |`
    )
    .join("\n");

  const routingLines = staff
    .map((s) => `- **${s.team} (${s.role}):** \`"${s.name} 출근해"\``)
    .join("\n");

  const md = `# Jiwoo & Co. 공식 사내 조직도 (ORG_CHART)

- **회사명:** Jiwoo & Co.
- **대표이사 (CEO):** 대표님
- **사내 본부 경로:** \`${process.cwd()}\`
- **최종 갱신일:** ${today}

---

## 1. 부서 편제 요약 (${deptSet.length}개 부서 · ${staff.length}명 전담 체제)

| 부서 | 소속 팀 | 담당자 | 직급 | 국적 | 전담 업무 | 인수인계 파일 |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
${rows}

---

## 2. 업무 배정 라우팅 가이드 (출근 호출 명령어)

${routingLines}
`;

  await fs.writeFile(orgPath, md, "utf-8");
}
