import { describe, expect, it } from "vitest";
import { getAIReply } from "@/components/octopus/ChatPanel";

describe("getAIReply", () => {
  it("returns the ROI template for week ROI questions", () => {
    expect(getAIReply("上一周ROI是多少？")).toContain("整体ROI为 3.82%");
  });

  it("returns the default guidance when no template matches", () => {
    expect(getAIReply("帮我分析一下会员积分")).toContain("当前知识库优先支持");
  });
});
