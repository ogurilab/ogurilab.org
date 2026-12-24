import { afterEach, describe, expect, it, vi } from "vitest";
import { asGroups, extractMembers, graduationYear, isAlumniGroup } from "../theme/lib/members";
import { code, p, text } from "./helpers";

const extract = (yaml: string) => extractMembers([p(text("前書き")), code("members.yaml", yaml)]);

afterEach(() => vi.restoreAllMocks());

describe("extractMembers", () => {
  it("区分ごとのメンバーを読む", () => {
    const data = extract("groups:\n  - name: 教員\n    members:\n      - name: 山田 太郎\n        role: 教授\n");
    expect(data?.groups).toEqual([{ name: "教員", members: [{ name: "山田 太郎", role: "教授" }] }]);
  });

  it("空欄の任意項目があっても、全員を捨てずに読む", () => {
    const data = extract("members:\n  - name: 山田\n    bio:\n    links:\n  - name: 佐藤\n");
    expect(data?.members).toEqual([{ name: "山田" }, { name: "佐藤" }]);
  });

  it("members.yaml が無いページは null", () => {
    expect(extractMembers([code("other.yaml", "members: []")])).toBeNull();
  });

  it.each([
    ["YAML として壊れている", "members: [\n"],
    ["name が無い", "members:\n  - role: 教授\n"],
    ["メンバーが 1 人もいない", "title: Members\n"],
  ])("%s ときは警告を出して null (ビルドは落とさない)", (_, yaml) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(extract(yaml)).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
  });
});

describe("asGroups", () => {
  it("区分の無い一覧は、無題の 1 区分にまとめる", () => {
    expect(asGroups({ members: [{ name: "山田" }] })).toEqual([
      { name: "", members: [{ name: "山田" }] },
    ]);
  });
});

describe("卒業生", () => {
  it("alumni と graduated を書けば、名前や役職の書き方によらない", () => {
    const [group] = extract(
      "groups:\n  - name: OB・OG\n    alumni: true\n    members:\n      - name: 山田\n        graduated: 2025\n",
    )!.groups!;
    expect(isAlumniGroup(group)).toBe(true);
    expect(graduationYear(group.members[0])).toBe("2025");
  });

  it("書いていなければ、区分名と役職から判定する", () => {
    expect(isAlumniGroup({ name: "卒業生", members: [{ name: "山田" }] })).toBe(true);
    expect(isAlumniGroup({ name: "学部4年生", members: [{ name: "山田", role: "学部4年" }] })).toBe(false);
    expect(graduationYear({ name: "山田", role: "2025年度卒(学士)" })).toBe("2025");
  });
});
