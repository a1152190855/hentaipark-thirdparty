// 多章作品优先读第二章，避免只测到简介或序言。日志不输出正文。
export async function verifyNovel(call, id, detail) {
  const chapters = detail.chapters;
  const chapterId = chapters == null ? detail.singleChapterId || '_' : (chapters[1] || chapters[0])?.id;
  if (!chapterId) return {ok: false, detail: '目录缺少章节编号'};
  const {paragraphs} = await call('textChapter', id, chapterId);
  if (!Array.isArray(paragraphs) || !paragraphs.length || paragraphs.some(p =>
    typeof p !== 'string' || !p.trim() || /<\/?(?:div|p|br|script|a|img)\b[^>]*>/i.test(p))) {
    return {ok: false, detail: '正文为空或含 HTML'};
  }
  return {ok: true, detail: `${chapters?.length ?? 1} 章，抽查 ${paragraphs.length} 段`};
}
